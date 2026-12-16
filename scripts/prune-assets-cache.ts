/**
 * Deletes `assets-cache/` entries that no build has used recently.
 *
 *   pnpm prune-assets-cache [--days <n>] [--dry-run]
 *
 * The caches in `lib/cache` mark an entry as used each time a build reads it, so anything unused
 * for `--days` (default 30) belongs to content that's gone, such as a deleted page's OG image. CI
 * runs this after every successful build, before the cache is saved.
 *
 * Locally, run it only right after a full `pnpm build`: dev servers and partial builds use only
 * some entries.
 */
import { pruneFileSystemCache } from '../lib/cache/pruneFileSystemCache';
import { parsePruneArgs } from './pruneAssetsCacheArgs';

const CACHE_DIR = './assets-cache';

const { days, dryRun } = parsePruneArgs(process.argv.slice(2));
const result = await pruneFileSystemCache(CACHE_DIR, {
  unusedSince: new Date(Date.now() - days * 24 * 60 * 60 * 1000),
  dryRun,
});

const megabytes = (result.bytesRemoved / 1024 / 1024).toFixed(1);
console.log(
  `${dryRun ? 'Would remove' : 'Removed'} ${result.removed.length} ${CACHE_DIR} entries unused for ${days} days (${megabytes} MB); kept ${result.kept}.`,
);
