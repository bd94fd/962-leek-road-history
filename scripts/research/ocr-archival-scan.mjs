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

const DEFAULT_MODEL = 'Qwen/Qwen2.5-VL-7B-Instruct';
const USER_AGENT =
  '962-leek-road-history/1.0 (+https://github.com/bd94fd/962-leek-road-history; archival-ocr-helper)';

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

function parseArgs(argv) {
  const opts = {
    input: null,
    out: null,
    model: DEFAULT_MODEL,
    local: false,
    archiveRef: 'UNASSIGNED_REF',
    recordType: 'directory_or_deed_scan',
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--local') opts.local = true;
    else if (arg === '--input' && argv[i + 1]) opts.input = argv[++i];
    else if (arg === '--out' && argv[i + 1]) opts.out = argv[++i];
    else if (arg === '--model' && argv[i + 1]) opts.model = argv[++i];
    else if (arg === '--archive-ref' && argv[i + 1]) opts.archiveRef = argv[++i];
    else if (arg === '--record-type' && argv[i + 1]) opts.recordType = argv[++i];
  }
  return opts;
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
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': mime,
        'user-agent': USER_AGENT,
      },
      body: buffer,
      signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`HF Inference API HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }
    const data = await res.json();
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
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
      'user-agent': USER_AGENT,
    },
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
    signal: AbortSignal.timeout(90_000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`HF Vision API HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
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

  const serialized = `${JSON.stringify(draft, null, 2)}\n`;
  if (opts.out) {
    const outPath = path.resolve(opts.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, serialized, 'utf8');
    console.log(
      `Wrote archival OCR transcription draft to ${outPath} (engine: ${ocrResult.engine})`
    );
  } else {
    process.stdout.write(serialized);
  }
}

main().catch((err) => {
  console.error(`Archival OCR failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
