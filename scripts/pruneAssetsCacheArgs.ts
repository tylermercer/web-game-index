export const DEFAULT_DAYS = 30;

export interface PruneArgs {
  days: number;
  dryRun: boolean;
}

/** Parses `[--days <n>] [--dry-run]`. Throws on anything else. */
export function parsePruneArgs(argv: string[]): PruneArgs {
  let days = DEFAULT_DAYS;
  let dryRun = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--days') {
      days = Number(argv[++i]);
      if (!Number.isFinite(days) || days < 0) throw new Error('--days needs a number of days, like 30');
    } else {
      throw new Error(`Unknown option ${arg}. Usage: pnpm prune-assets-cache [--days <n>] [--dry-run]`);
    }
  }
  return { days, dryRun };
}
