// @vitest-environment node
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DATA_PATH,
  DEFAULT_SCHEMA_PATH,
  loadDefinedSourceIds,
  validateArchivalDataset,
} from './validate-records.mjs';

describe('validate-records homonym checks', () => {
  const schema = JSON.parse(fs.readFileSync(DEFAULT_SCHEMA_PATH, 'utf8'));
  const baseDataset = JSON.parse(fs.readFileSync(DEFAULT_DATA_PATH, 'utf8'));
  const definedSourceIds = loadDefinedSourceIds();

  it('rejects excluded homonyms injected into record.resident.{name,biography,tradeOrRole,highlight}', () => {
    for (const [field, value] of [
      ['name', 'John Smith of Norton Green'],
      ['biography', 'Moved from ST6 8PE to Bucknall.'],
      ['tradeOrRole', 'Lincolnshire farm labourer'],
      ['highlight', 'Recorded at Norton Green terrace'],
    ]) {
      const clone = structuredClone(baseDataset);
      const residentRecord = clone.transcriptions.find((r) => r.resident);
      expect(residentRecord).toBeDefined();
      residentRecord.resident[field] = value;

      const errors = validateArchivalDataset(clone, schema, definedSourceIds);
      expect(
        errors.some((e) => e.includes(`.resident.${field}`) && e.includes('homonym')),
        `expected homonym error for resident.${field}`
      ).toBe(true);
    }
  });

  it('rejects excluded homonyms injected into dataset.archives[*] text fields and archiveReferences', () => {
    const clone = structuredClone(baseDataset);
    clone.archives[0].detail = 'Survey covers Bucknall, Lincolnshire parishes.';
    clone.archives[0].archiveReferences = ['Norton Green ST6 8PE schedule'];

    const errors = validateArchivalDataset(clone, schema, definedSourceIds);
    expect(errors.some((e) => e.includes('.detail') && e.includes('homonym'))).toBe(true);
    expect(errors.some((e) => e.includes('.archiveReferences') && e.includes('homonym'))).toBe(
      true
    );
  });
});
