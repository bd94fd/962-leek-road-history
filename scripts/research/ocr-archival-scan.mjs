#!/usr/bin/env node
/**
 * On-demand Archival OCR Helper for scanned deeds, street directories, and
 * historic newspaper pages.
 *
 * Supports:
 *  1. Hugging Face Inference API (free tier via optional HF_TOKEN env var)
 *     using open vision/OCR models such as Qwen/Qwen2.5-VL-7B-Instruct or
 *     microsoft/trocr-base-printed.
 *  2. Local open-source OCR fallback via `tesseract` CLI (`--local`).
 *
 * Outputs structured JSON transcription drafts compatible with
 * `src/data/archivalRecords.json` for manual human verification.
 *
 * NOT run during offline CI (`npm run verify`).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs as nodeParseArgs } from 'node:util';
import { OutboundUrlError } from '../lib/firecrawl-guard.mjs';
import { loadDefinedSourceIds } from '../validate-records.mjs';
import { fetchJson, runMain, USER_AGENT, writeJsonFile } from './lib.mjs';

const DEFAULT_MODEL = 'Qwen/Qwen2.5-VL-7B-Instruct';
const HF_ROUTER_HOST = 'router.huggingface.co';
const HF_MODEL_ID_REGEX = /^[A-Za-z0-9][A-Za-z0-9._-]*\/[A-Za-z0-9][A-Za-z0-9._-]*$/;

export function validateHuggingFaceModelId(model) {
  const normalized = typeof model === 'string' ? model.trim() : '';
  if (!HF_MODEL_ID_REGEX.test(normalized)) {
    throw new RangeError(
      `Invalid --model "${model}": must match "<owner>/<model>" using alphanumeric, dot, underscore, or hyphen characters`
    );
  }
  const [owner, repo] = normalized.split('/');
  if (owner === '..' || repo === '..' || normalized.includes('..')) {
    throw new RangeError(`Invalid --model "${model}": path traversal segments are not allowed`);
  }
  return normalized;
}

function validateHuggingFaceRouterUrl(rawUrl, parsed) {
  if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== HF_ROUTER_HOST) {
    throw new OutboundUrlError(
      `Disallowed Hugging Face OCR target "${rawUrl}": expected https://${HF_ROUTER_HOST}`,
      { code: 'DISALLOWED_HOST', url: rawUrl }
    );
  }
}
const OCR_USER_AGENT = USER_AGENT.replace('polite-research-script', 'archival-ocr-helper');
const VALID_RECORD_TYPES = new Set([
  'resident_attestation',
  'numbering_bridge',
  'archive_slot',
  'unconfirmed_lead',
]);
const VALID_PARISHES = new Set(['Bucknall', 'Hanley', 'Bucknall / Hanley', 'Stoke-on-Trent']);

function printHelp() {
  console.log(`Usage: node scripts/research/ocr-archival-scan.mjs --input <image> [options]

Transcribes a scanned archival document (deed, directory page, valuation sheet,
or newspaper clipping) into a structured JSON draft compatible with
src/data/archivalRecords.schema.json (#/$defs/TranscriptionRecord).

Options:
  --input <path>            Path to local PNG/JPG/TIFF scan (required)
  --out <path>              Write JSON transcription draft to file (default: stdout)
  --model <hf-model>        Hugging Face model ID (default: ${DEFAULT_MODEL})
                            Also supports OCR models like microsoft/trocr-base-printed
  --local                   Use local open-source 'tesseract' CLI instead of HF Inference API
  --archive-ref <ref>       Archival reference (e.g. "TNA IR 58/79861" or "SD 1085")
  --record-type <type>      Record type: resident_attestation | numbering_bridge | archive_slot | unconfirmed_lead (default: "unconfirmed_lead")
  --repository-code <code>  Repository code (default: "SCA")
  --source-citation <text>  Human-readable source citation (default derived from archive-ref and scan filename)
  --source-id <id>          Valid SourceId from src/data/sources.ts (repeatable; default: "stoke_archives_renumbering")
  --parish <parish>         Parish: Bucknall | Hanley | Bucknall / Hanley | Stoke-on-Trent (default: "Hanley")
  --numeric-order <n>       Optional numeric house order (1..200)
  --help, -h                Show this help message

Environment variables:
  HF_TOKEN                  Free Hugging Face API token (https://huggingface.co/settings/tokens)

Examples:
  HF_TOKEN=hf_xxx npm run research:ocr -- --input scan.png --archive-ref "SD 1085" --out draft.json
  npm run research:ocr -- --input scan.png --local --repository-code TNA --source-id tna_ir58_valuation --out draft.json
`);
}

export function parseArgs(argv) {
  const { values } = nodeParseArgs({
    args: argv,
    strict: false,
    options: {
      help: { type: 'boolean', short: 'h', default: false },
      local: { type: 'boolean', default: false },
      input: { type: 'string' },
      out: { type: 'string' },
      model: { type: 'string' },
      'archive-ref': { type: 'string' },
      'record-type': { type: 'string' },
      'repository-code': { type: 'string' },
      'source-citation': { type: 'string' },
      'source-id': { type: 'string', multiple: true },
      parish: { type: 'string' },
      'numeric-order': { type: 'string' },
    },
  });

  const recordType =
    typeof values['record-type'] === 'string' && values['record-type']
      ? values['record-type']
      : 'unconfirmed_lead';
  if (!VALID_RECORD_TYPES.has(recordType)) {
    throw new RangeError(
      `Invalid --record-type "${recordType}": must be one of ${[...VALID_RECORD_TYPES].join(', ')}`
    );
  }

  const parish = typeof values.parish === 'string' && values.parish ? values.parish : 'Hanley';
  if (!VALID_PARISHES.has(parish)) {
    throw new RangeError(
      `Invalid --parish "${parish}": must be one of ${[...VALID_PARISHES].join(', ')}`
    );
  }

  let numericOrder;
  if (typeof values['numeric-order'] === 'string' && values['numeric-order'].trim() !== '') {
    const parsed = Number.parseInt(values['numeric-order'], 10);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 200) {
      throw new RangeError(
        `Invalid --numeric-order "${values['numeric-order']}": must be an integer between 1 and 200`
      );
    }
    numericOrder = parsed;
  }

  const rawSourceIds = Array.isArray(values['source-id'])
    ? values['source-id'].filter((id) => typeof id === 'string' && id.trim().length > 0)
    : [];

  const rawModel = typeof values.model === 'string' && values.model ? values.model : DEFAULT_MODEL;
  const model = validateHuggingFaceModelId(rawModel);

  return {
    input: typeof values.input === 'string' && values.input ? values.input : null,
    out: typeof values.out === 'string' && values.out ? values.out : null,
    model,
    local: Boolean(values.local),
    archiveRef:
      typeof values['archive-ref'] === 'string' && values['archive-ref']
        ? values['archive-ref']
        : 'UNASSIGNED_REF',
    recordType,
    repositoryCode:
      typeof values['repository-code'] === 'string' && values['repository-code']
        ? values['repository-code']
        : 'SCA',
    sourceCitation:
      typeof values['source-citation'] === 'string' && values['source-citation']
        ? values['source-citation']
        : null,
    sourceIds: rawSourceIds.length > 0 ? rawSourceIds : ['stoke_archives_renumbering'],
    parish,
    numericOrder,
    help: Boolean(values.help),
  };
}

function detectMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.tif' || ext === '.tiff') return 'image/tiff';
  return 'application/octet-stream';
}

function runLocalTesseract(inputPath) {
  try {
    const text = execFileSync('tesseract', [inputPath, 'stdout', '-l', 'eng'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { engine: 'tesseract-local', text: text.trim() };
  } catch (err) {
    throw new Error(
      `Local tesseract OCR failed (${err instanceof Error ? err.message : String(err)}).\n` +
        'Install tesseract (e.g. `sudo apt install tesseract-ocr` or `brew install tesseract`) ' +
        'or set HF_TOKEN to use the free Hugging Face Inference API.'
    );
  }
}

export async function runHuggingFaceOcr(inputPath, model, token, options = {}) {
  const validatedModel = validateHuggingFaceModelId(model);
  const buffer = fs.readFileSync(inputPath);
  const mime = detectMimeType(inputPath);
  const { fetchImpl, sleep, maxRetries } = options;

  if (/trocr/i.test(validatedModel)) {
    const [owner, repo] = validatedModel.split('/');
    const url = `https://${HF_ROUTER_HOST}/hf-inference/models/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
    const data = await fetchJson(url, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': mime,
      },
      userAgent: OCR_USER_AGENT,
      body: buffer,
      timeoutMs: 60_000,
      errorPrefix: 'HF Inference API HTTP',
      includeErrorBody: true,
      validateUrl: validateHuggingFaceRouterUrl,
      ...(fetchImpl ? { fetchImpl } : {}),
      ...(sleep ? { sleep } : {}),
      ...(maxRetries !== undefined ? { maxRetries } : {}),
    });
    const text = Array.isArray(data)
      ? data
          .map((x) => x.generated_text ?? '')
          .join('\n')
          .trim()
      : String(data?.generated_text ?? '').trim();
    return { engine: `huggingface-inference:${validatedModel}`, text };
  }

  // Vision-Language Model via Hugging Face Router OpenAI-compatible chat completions endpoint
  const base64 = buffer.toString('base64');
  const url = `https://${HF_ROUTER_HOST}/v1/chat/completions`;
  const data = await fetchJson(url, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
    },
    userAgent: OCR_USER_AGENT,
    body: JSON.stringify({
      model: validatedModel,
      max_tokens: 1500,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Transcribe all text from this historic British archival document accurately, preserving house numbers (e.g. Trent Terrace / Leek Road), names, dates, and occupations verbatim. Do not invent illegible words; mark uncertain text with [?].',
            },
            {
              type: 'image_url',
              image_url: { url: `data:${mime};base64,${base64}` },
            },
          ],
        },
      ],
    }),
    timeoutMs: 90_000,
    errorPrefix: 'HF Vision API HTTP',
    includeErrorBody: true,
    validateUrl: validateHuggingFaceRouterUrl,
    ...(fetchImpl ? { fetchImpl } : {}),
    ...(sleep ? { sleep } : {}),
    ...(maxRetries !== undefined ? { maxRetries } : {}),
  });
  const text = String(data?.choices?.[0]?.message?.content ?? '').trim();
  return { engine: `huggingface-vlm:${validatedModel}`, text };
}

export function buildArchivalDraft({
  inputPath,
  archiveRef = 'UNASSIGNED_REF',
  recordType = 'unconfirmed_lead',
  repositoryCode = 'SCA',
  sourceCitation = null,
  sourceIds = ['stoke_archives_renumbering'],
  parish = 'Hanley',
  numericOrder,
  engine = 'tesseract-local',
  text = '',
  definedSourceIds = loadDefinedSourceIds(),
}) {
  if (!VALID_RECORD_TYPES.has(recordType)) {
    throw new RangeError(
      `Invalid recordType "${recordType}": must be one of ${[...VALID_RECORD_TYPES].join(', ')}`
    );
  }
  if (!VALID_PARISHES.has(parish)) {
    throw new RangeError(
      `Invalid parish "${parish}": must be one of ${[...VALID_PARISHES].join(', ')}`
    );
  }

  const normalizedSourceIds = Array.isArray(sourceIds) && sourceIds.length > 0 ? sourceIds : [];
  if (normalizedSourceIds.length === 0) {
    throw new Error('At least one valid sourceId is required for an archival OCR draft.');
  }
  for (const sid of normalizedSourceIds) {
    if (!definedSourceIds.has(sid)) {
      throw new Error(`Unknown --source-id "${sid}": must be defined in src/data/sources.ts`);
    }
  }

  const scanFilename = path.basename(inputPath);
  const baseName = path
    .basename(inputPath, path.extname(inputPath))
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
  const safeBase = baseName || 'scan';
  const trimmedText = String(text ?? '').trim();
  const historicAddress = {
    addressAsRecorded: 'VERIFY_FROM_TRANSCRIPTION',
    parish,
  };
  if (typeof numericOrder === 'number' && Number.isInteger(numericOrder)) {
    historicAddress.numericOrder = numericOrder;
  }

  return {
    id: `ocr_draft_${safeBase}_${Date.now()}`,
    recordType,
    repositoryCode,
    archiveReference: archiveRef,
    transcriptionStatus: trimmedText ? 'transcribed' : 'pending',
    evidenceConfidence: 'unconfirmed',
    sourceCitation:
      sourceCitation ??
      `${repositoryCode} ${archiveRef} (OCR scan ${scanFilename}; unconfirmed draft pending human verification)`,
    sourceIds: normalizedSourceIds,
    historicAddress,
    transcriptionText: trimmedText || 'No text extracted — inspect scan manually.',
    notes: `Auto-generated OCR draft from ${scanFilename} using ${engine} at ${new Date().toISOString()}. Review verbatim against the original scan and confirm Bucknall / Hanley (ST1 6AT) provenance before promoting to src/data/archivalRecords.json.`,
  };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.input) {
    printHelp();
    if (!opts.help && !opts.input) {
      process.exitCode = 1;
    }
    return;
  }

  const inputPath = path.resolve(opts.input);
  if (!fs.existsSync(inputPath)) {
    console.error(`Input file not found: ${inputPath}`);
    process.exit(1);
  }

  const hfToken = process.env.HF_TOKEN?.trim();
  let ocrResult;

  if (opts.local) {
    ocrResult = runLocalTesseract(inputPath);
  } else if (hfToken) {
    ocrResult = await runHuggingFaceOcr(inputPath, opts.model, hfToken);
  } else {
    console.log(
      'No HF_TOKEN environment variable detected. Trying local open-source `tesseract` OCR fallback...\n' +
        'Tip: set HF_TOKEN=<your-free-hf-token> to use Hugging Face Inference API (' +
        `${opts.model}) or pass --local explicitly.`
    );
    ocrResult = runLocalTesseract(inputPath);
  }

  const draft = buildArchivalDraft({
    inputPath,
    archiveRef: opts.archiveRef,
    recordType: opts.recordType,
    repositoryCode: opts.repositoryCode,
    sourceCitation: opts.sourceCitation,
    sourceIds: opts.sourceIds,
    parish: opts.parish,
    numericOrder: opts.numericOrder,
    engine: ocrResult.engine,
    text: ocrResult.text,
  });

  if (opts.out) {
    const outPath = writeJsonFile(opts.out, draft);
    console.log(
      `Wrote archival OCR transcription draft to ${outPath} (engine: ${ocrResult.engine})`
    );
  } else {
    process.stdout.write(`${JSON.stringify(draft, null, 2)}\n`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  runMain(main, 'Archival OCR failed');
}
