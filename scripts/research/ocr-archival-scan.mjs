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
import { fetchJson, runMain, USER_AGENT, writeJsonFile } from './lib.mjs';

const DEFAULT_MODEL = 'Qwen/Qwen2.5-VL-7B-Instruct';
const OCR_USER_AGENT = USER_AGENT.replace('polite-research-script', 'archival-ocr-helper');

function printHelp() {
  console.log(`Usage: node scripts/research/ocr-archival-scan.mjs --input <image> [options]

Transcribes a scanned archival document (deed, directory page, valuation sheet,
or newspaper clipping) into a structured JSON draft compatible with
src/data/archivalRecords.json.

Options:
  --input <path>        Path to local PNG/JPG/TIFF scan (required)
  --out <path>          Write JSON transcription draft to file (default: stdout)
  --model <hf-model>    Hugging Face model ID (default: ${DEFAULT_MODEL})
                        Also supports OCR models like microsoft/trocr-base-printed
  --local               Use local open-source 'tesseract' CLI instead of HF Inference API
  --archive-ref <ref>   Archival reference (e.g. "TNA IR 58/79861" or "SD 1085")
  --record-type <type>  Record type (default: "directory_or_deed_scan")
  --help, -h            Show this help message

Environment variables:
  HF_TOKEN              Free Hugging Face API token (https://huggingface.co/settings/tokens)

Examples:
  HF_TOKEN=hf_xxx npm run research:ocr -- --input scan.png --archive-ref "SD 1085" --out draft.json
  npm run research:ocr -- --input scan.png --local --out draft.json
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
    },
  });

  return {
    input: typeof values.input === 'string' && values.input ? values.input : null,
    out: typeof values.out === 'string' && values.out ? values.out : null,
    model: typeof values.model === 'string' && values.model ? values.model : DEFAULT_MODEL,
    local: Boolean(values.local),
    archiveRef:
      typeof values['archive-ref'] === 'string' && values['archive-ref']
        ? values['archive-ref']
        : 'UNASSIGNED_REF',
    recordType:
      typeof values['record-type'] === 'string' && values['record-type']
        ? values['record-type']
        : 'directory_or_deed_scan',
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

async function runHuggingFaceOcr(inputPath, model, token) {
  const buffer = fs.readFileSync(inputPath);
  const mime = detectMimeType(inputPath);

  if (/trocr/i.test(model)) {
    const url = `https://router.huggingface.co/hf-inference/models/${model}`;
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
    });
    const text = Array.isArray(data)
      ? data
          .map((x) => x.generated_text ?? '')
          .join('\n')
          .trim()
      : String(data?.generated_text ?? '').trim();
    return { engine: `huggingface-inference:${model}`, text };
  }

  // Vision-Language Model via Hugging Face Router OpenAI-compatible chat completions endpoint
  const base64 = buffer.toString('base64');
  const url = 'https://router.huggingface.co/v1/chat/completions';
  const data = await fetchJson(url, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
    },
    userAgent: OCR_USER_AGENT,
    body: JSON.stringify({
      model,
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
  });
  const text = String(data?.choices?.[0]?.message?.content ?? '').trim();
  return { engine: `huggingface-vlm:${model}`, text };
}

function buildArchivalDraft({ inputPath, archiveRef, recordType, engine, text }) {
  const baseName = path
    .basename(inputPath, path.extname(inputPath))
    .replace(/[^a-z0-9]+/gi, '_')
    .toLowerCase();
  return {
    id: `ocr_draft_${baseName}_${Date.now()}`,
    recordType,
    transcriptionStatus: 'draft',
    evidenceConfidence: 'unconfirmed',
    archiveReference: archiveRef,
    sourceImage: path.basename(inputPath),
    transcriptionText: text,
    historicAddress: {
      terraceName: 'Trent Terrace',
      addressAsRecorded: 'VERIFY_FROM_TRANSCRIPTION',
      numericOrder: null,
    },
    verificationNotes:
      'Auto-generated OCR draft. Review verbatim against the original scan and confirm Bucknall / Hanley (ST1 6AT) provenance (excluding Norton Green ST6 8PE) before adding to src/data/archivalRecords.json.',
    ocrMetadata: {
      engine,
      generatedAt: new Date().toISOString(),
    },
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
