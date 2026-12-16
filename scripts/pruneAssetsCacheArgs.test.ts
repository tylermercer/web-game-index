import { describe, expect, it } from 'vitest';
import { DEFAULT_DAYS, parsePruneArgs } from './pruneAssetsCacheArgs';

describe('parsePruneArgs', () => {
  it('defaults to 30 days, not a dry run', () => {
    expect(parsePruneArgs([])).toEqual({ days: DEFAULT_DAYS, dryRun: false });
    expect(DEFAULT_DAYS).toBe(30);
  });

  it('reads --days and --dry-run in any order', () => {
    expect(parsePruneArgs(['--dry-run', '--days', '7'])).toEqual({ days: 7, dryRun: true });
    expect(parsePruneArgs(['--days', '0'])).toEqual({ days: 0, dryRun: false });
  });

  it('rejects a missing or bad day count', () => {
    expect(() => parsePruneArgs(['--days'])).toThrow(/number of days/);
    expect(() => parsePruneArgs(['--days', 'ten'])).toThrow(/number of days/);
    expect(() => parsePruneArgs(['--days', '-1'])).toThrow(/number of days/);
  });

  it('rejects unknown options', () => {
    expect(() => parsePruneArgs(['--force'])).toThrow(/Unknown option --force/);
  });
});
