// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  collectImports,
  collectRuntimeExports,
  getStrippedSource,
  resolveImportTarget,
  runExportBoundaryCheck,
  stripComments,
} from './check-exports.mjs';

const tempDirs = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-exports-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  vi.restoreAllMocks();
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('scripts/check-exports.mjs', () => {
  it('strips line and block comments while preserving strings, URLs, escaped quotes, template literals, and block-comment newlines', () => {
    const input = [
      'const url = "https://example.org/a//b/*c*/"; // trailing comment',
      "const single = 'it\\'s // not a comment /* here */';",
      'const tpl = `hello \\` // still template /* keep */`;',
      '/* block line 1',
      '   block line 2',
      '   block line 3 */',
      'export const kept = 1;',
    ].join('\n');

    const stripped = stripComments(input);
    expect(stripped).toContain('const url = "https://example.org/a//b/*c*/"; ');
    expect(stripped).not.toContain('trailing comment');
    expect(stripped).toContain("const single = 'it\\'s // not a comment /* here */';");
    expect(stripped).toContain('const tpl = `hello \\` // still template /* keep */`;');
    expect(stripped).not.toContain('block line');
    expect(stripped.split('\n')).toHaveLength(input.split('\n').length);
    expect(stripped).toContain('export const kept = 1;');
  });

  it('caches stripped file reads across collectImports and collectRuntimeExports', () => {
    const dir = makeTempDir();
    const targetFile = path.join(dir, 'sample.ts');
    fs.writeFileSync(
      targetFile,
      '// header comment\nexport const alpha = 1;\nexport function beta() { return alpha; }\n'
    );

    const caches = {
      strippedSourceByPath: new Map(),
      importTargetByKey: new Map(),
      isFileByPath: new Map(),
      knownFilesSet: null,
    };

    const readSpy = vi.spyOn(fs, 'readFileSync');
    const first = getStrippedSource(targetFile, caches);
    const exportsSet = collectRuntimeExports(targetFile, caches);
    const usedByFile = new Map();
    const wildcardFiles = new Set();
    collectImports(targetFile, usedByFile, wildcardFiles, caches);

    expect(first).toContain('export const alpha = 1;');
    expect([...exportsSet]).toEqual(['alpha', 'beta']);
    expect(readSpy).toHaveBeenCalledTimes(1);
  });

  it('memoizes resolveImportTarget filesystem probes for repeated specifiers', () => {
    const fromFile = path.resolve(import.meta.dirname, '..', 'src', 'App.tsx');
    const caches = {
      strippedSourceByPath: new Map(),
      importTargetByKey: new Map(),
      isFileByPath: new Map(),
      knownFilesSet: null,
    };

    const statSpy = vi.spyOn(fs, 'statSync');
    const first = resolveImportTarget(fromFile, './data/types', caches);
    const callsAfterFirst = statSpy.mock.calls.length;
    const second = resolveImportTarget(fromFile, './data/types', caches);

    expect(first).toBe('src/data/types.ts');
    expect(second).toBe('src/data/types.ts');
    expect(statSpy.mock.calls.length).toBe(callsAfterFirst);
  });

  it('tracks named member accesses on dynamic import() instead of blanket-wildcarding', () => {
    const dir = makeTempDir();
    const targetFile = path.join(dir, 'lazyUtil.ts');
    const callerFile = path.join(dir, 'caller.ts');
    fs.writeFileSync(
      targetFile,
      'export function usedViaAwait() {}\nexport function usedViaThen() {}\nexport function unusedHelper() {}\nexport default function LazyComp() {}\n'
    );
    fs.writeFileSync(
      callerFile,
      [
        "async function run() { const { usedViaAwait } = await import('./lazyUtil'); return usedViaAwait; }",
        "void import('./lazyUtil').then((m) => m.usedViaThen());",
        "const loadComp = () => import('./lazyUtil');",
      ].join('\n')
    );

    const usedByFile = new Map();
    const wildcardFiles = new Set();
    collectImports(callerFile, usedByFile, wildcardFiles);

    const targetRel = path
      .relative(path.resolve(import.meta.dirname, '..'), targetFile)
      .split(path.sep)
      .join('/');
    expect(wildcardFiles.has(targetRel)).toBe(false);
    expect([...(usedByFile.get(targetRel) ?? [])].sort()).toEqual([
      'default',
      'usedViaAwait',
      'usedViaThen',
    ]);
  });

  it('ignores TypeScript inline type queries so they do not wildcard-mark the target module', () => {
    const dir = makeTempDir();
    const targetFile = path.join(dir, 'savedModel.ts');
    const callerFile = path.join(dir, 'consumer.ts');
    fs.writeFileSync(
      targetFile,
      'export interface SavedItem { id: string; }\nexport const UNUSED_CONST = 1;\nexport function usedFn() {}\n'
    );
    fs.writeFileSync(
      callerFile,
      [
        "import { usedFn } from './savedModel';",
        "type Alias = import('./savedModel').SavedItem;",
        "type PartialAlias = Partial<import('./savedModel').SavedItem>;",
        "type ModType = typeof import('./savedModel');",
        'export const ref = usedFn;',
      ].join('\n')
    );

    const usedByFile = new Map();
    const wildcardFiles = new Set();
    collectImports(callerFile, usedByFile, wildcardFiles);

    const targetRel = path
      .relative(path.resolve(import.meta.dirname, '..'), targetFile)
      .split(path.sep)
      .join('/');
    expect(wildcardFiles.has(targetRel)).toBe(false);
    expect([...(usedByFile.get(targetRel) ?? [])]).toEqual(['usedFn']);
  });

  it('tracks named member accesses on loadTsModule(path.join(ROOT, ...)) calls', () => {
    const dir = makeTempDir();
    const callerFile = path.join(dir, 'scriptCaller.mjs');
    fs.writeFileSync(
      callerFile,
      [
        "import path from 'node:path';",
        "const mod = await loadTsModule(path.join(ROOT, 'src', 'data', 'overviewData.ts'));",
        'console.log(mod.KEY_FACTS);',
      ].join('\n')
    );

    const usedByFile = new Map();
    const wildcardFiles = new Set();
    collectImports(callerFile, usedByFile, wildcardFiles);

    expect(wildcardFiles.has('src/data/overviewData.ts')).toBe(false);
    expect(usedByFile.get('src/data/overviewData.ts')?.has('KEY_FACTS')).toBe(true);
  });

  it('passes export boundary check on the repository with zero violations and zero stale allowlist entries', () => {
    const result = runExportBoundaryCheck();
    expect(result.violations).toEqual([]);
    expect(result.staleAllowlist).toEqual([]);
    expect(result.totalExportsChecked).toBeGreaterThan(100);
    expect(result.moduleCount).toBeGreaterThan(50);
  });

  it('validates scripts/lib/ exports and flags stale scripts/lib allowlist entries', () => {
    const result = runExportBoundaryCheck({
      allowedUnusedExports: new Set(['scripts/lib/media-catalogs.mjs:MEDIA_CATALOGS']),
    });
    expect(result.staleAllowlist).toContain(
      'scripts/lib/media-catalogs.mjs:MEDIA_CATALOGS (export now has a production caller)'
    );
  });

  it('flags stale ALLOWED_UNUSED_EXPORTS entries for missing or now-used exports', () => {
    const result = runExportBoundaryCheck({
      allowedUnusedExports: new Set([
        'src/utils/printWorkflow.ts:nonExistentExport',
        'src/utils/printWorkflow.ts:runPrintDossier',
      ]),
    });
    expect(result.staleAllowlist).toEqual([
      'src/utils/printWorkflow.ts:nonExistentExport (export does not exist)',
      'src/utils/printWorkflow.ts:runPrintDossier (export now has a production caller)',
    ]);
  });
});
