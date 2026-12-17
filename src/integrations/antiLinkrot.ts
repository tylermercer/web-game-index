import type { AstroIntegration } from 'astro';
import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The `<loc>` URLs in a sitemap or sitemap index. */
export function sitemapLocs(xml: string): string[] {
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) => decodeXml(match[1] ?? ''));
}

function decodeXml(text: string): string {
  return text
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'")
    .replaceAll('&amp;', '&');
}

function escapeRegExp(text: string): string {
  return text.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Patterns for the source paths of the rules in a Cloudflare `_redirects` file. A `*` splat matches
 * anything, and a `:name` placeholder matches one path segment. Sources are matched exactly, so a
 * rule for `/old` doesn't cover `/old/`. Rules whose source is a full URL are skipped: Workers
 * static assets only redirect paths on the site's own domains, and paths are what this compares.
 * So are rules with a status that isn't a redirect (3xx), such as a `200` rewrite or a `404`
 * (Netlify's `/* /index.html 200`): they don't send old links anywhere. A rule with no status
 * redirects (302).
 */
export function parseRedirectsFile(text: string): RegExp[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'))
    .map((line) => line.split(/\s+/))
    .filter(([source, , status]) => source?.startsWith('/') && (status === undefined || /^3\d\d!?$/.test(status)))
    .map(([source = '']) => {
      const pattern = source
        .split(/(\*|:[A-Za-z]\w*)/)
        .map((part) => (part === '*' ? '.*' : part.startsWith(':') ? '[^/]+' : escapeRegExp(part)))
        .join('');
      return new RegExp(`^${pattern}$`);
    });
}

/**
 * Patterns for the sources of the Astro config's `redirects`, whose keys are routes: `[param]`
 * matches one path segment and `[...rest]` any number. Astro builds each as a page, so with or
 * without a trailing slash, it's served. Routes are written without `base`, which the sitemap's
 * paths include, so it's added to them.
 */
export function parseAstroRedirects(redirects: Record<string, unknown>, base = '/'): RegExp[] {
  const prefix = stripTrailingSlash(base) === '/' ? '' : stripTrailingSlash(base);
  return Object.keys(redirects).map((route) => {
    const pattern = stripTrailingSlash(`${prefix}${route}`)
      .split(/(\[\.\.\.[^\]]+\]|\[[^\]]+\])/)
      .map((part) => (part.startsWith('[...') ? '.*' : part.startsWith('[') ? '[^/]+' : escapeRegExp(part)))
      .join('');
    return new RegExp(`^${pattern}/?$`);
  });
}

function stripTrailingSlash(path: string): string {
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
}

/**
 * The paths from production's sitemap that the new build neither lists in its sitemap nor
 * redirects. A page that only gains or loses its trailing slash isn't missing: the Workers static
 * assets redirect between the two. Paths are decoded (`/café/`); a redirect's source may be
 * written decoded or percent-encoded.
 */
export function findMissingPaths(production: string[], current: string[], redirects: RegExp[]): string[] {
  const listed = new Set(current.map(stripTrailingSlash));
  return production.filter(
    (path) =>
      !listed.has(stripTrailingSlash(path)) &&
      !redirects.some((pattern) => pattern.test(path) || pattern.test(encodeURI(path))),
  );
}

/** A URL's path, decoded (`/caf%C3%A9/` is `/café/`), as built files and redirect rules name it. */
function decodedPath(url: URL): string {
  try {
    return decodeURIComponent(url.pathname);
  } catch {
    return url.pathname;
  }
}

async function readIfExists(path: string): Promise<string | undefined> {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
}

/** How long to wait for each of production's sitemap files. */
export const FETCH_TIMEOUT_MS = 10_000;

/** A sitemap file's text and where it was read from (after any redirects). */
type SitemapFile = { text: string; url: URL };

/** Reads a sitemap file at a URL, or returns `undefined` if there's none there. */
type ReadSitemap = (url: URL) => Promise<SitemapFile | undefined>;

/**
 * The page paths in a set of sitemaps, or why they couldn't be read. `noIndex` marks the one
 * expected problem: there's no sitemap at the index's URL at all, as before a site's first deploy.
 */
export type SitemapPaths = { paths: string[] } | { problem: string; noIndex?: true };

/**
 * The page paths in the sitemap index at `indexUrl` and the sitemaps it lists, or, if it's a plain
 * sitemap (`<urlset>`), its own. Sitemaps on other origins (such as `@astrojs/sitemap`'s
 * `customSitemaps`) are skipped. Both the origin asked for and the one the index was read from,
 * after redirects, count: an index at `example.com` that redirects to `www.example.com` lists
 * `example.com` sitemaps if the site was built with `site` as `example.com`, and `www` ones if not.
 */
export async function collectSitemapPaths(indexUrl: URL, read: ReadSitemap): Promise<SitemapPaths> {
  const index = await read(indexUrl);
  if (index === undefined) return { problem: `there's no sitemap at ${indexUrl.href}`, noIndex: true };
  if (/<urlset[\s>]/.test(index.text)) {
    return { paths: [...new Set(sitemapLocs(index.text).map((loc) => decodedPath(new URL(loc))))].sort() };
  }
  const listed = sitemapLocs(index.text).map((loc) => new URL(loc));
  if (listed.length === 0) return { problem: `${index.url.href} isn't a sitemap, or lists no sitemaps` };
  const ownOrigins = new Set([indexUrl.origin, index.url.origin]);
  const sitemapUrls = listed.filter((url) => ownOrigins.has(url.origin));
  if (sitemapUrls.length === 0) {
    const origins = [...new Set(listed.map((url) => url.origin))].join(', ');
    return { problem: `${index.url.href} lists no sitemaps on ${[...ownOrigins].join(' or ')}, only on ${origins}` };
  }

  const paths: string[] = [];
  for (const url of sitemapUrls) {
    const sitemap = await read(url);
    if (sitemap === undefined) return { problem: `couldn't read ${url.href}` };
    paths.push(...sitemapLocs(sitemap.text).map((loc) => decodedPath(new URL(loc))));
  }
  return { paths: [...new Set(paths)].sort() };
}

/** Where a sitemap was built. The build output doesn't include `base`, so it's stripped from the URL's path. */
export function sitemapFile(outDir: string, url: URL, base: string): string {
  const prefix = base.endsWith('/') ? base : `${base}/`;
  const path = decodeURIComponent(url.pathname);
  return join(outDir, path.startsWith(prefix) ? path.slice(prefix.length) : path);
}

/**
 * Production's sitemap paths, or why they couldn't be read. Only a 404 counts as "no sitemap
 * there"; any other status that isn't OK (a 403 from bot protection, a 5xx) is a failure to reach it.
 */
async function fetchProductionPaths(indexUrl: URL): Promise<SitemapPaths> {
  const fetchText: ReadSitemap = async (url) => {
    const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (response.status === 404) return undefined;
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${url.href}`);
    return { text: await response.text(), url: new URL(response.url || url) };
  };
  try {
    return await collectSitemapPaths(indexUrl, fetchText);
  } catch (error) {
    // Offline, timed out, or the domain doesn't resolve yet.
    return { problem: `couldn't reach ${indexUrl.href} (${error instanceof Error ? error.message : String(error)})` };
  }
}

/**
 * Whether the build output has a page at `path` (as `<path>/index.html` or `<path>.html`), so it's
 * still served even if the sitemap no longer lists it, such as a page made `noindex`.
 */
export async function isBuilt(outDir: string, path: string, base: string): Promise<boolean> {
  const prefix = stripTrailingSlash(base) === '/' ? '' : stripTrailingSlash(base);
  const relative = stripTrailingSlash(path.startsWith(`${prefix}/`) ? path.slice(prefix.length) : path);
  const candidates = [join(outDir, relative, 'index.html'), join(outDir, `${relative === '/' ? '/index' : relative}.html`)];
  for (const candidate of candidates) {
    try {
      await access(candidate);
      return true;
    } catch {
      // Try the next form.
    }
  }
  return false;
}

/**
 * Fails the build when a page in production's sitemap is in neither this build's sitemap nor a
 * redirect (`_redirects` in the build output, or the Astro config's `redirects`), so links to it
 * from elsewhere don't break. A page this build still has but no longer lists (made `noindex`,
 * say) isn't missing: it's still served.
 *
 * Production's sitemap is fetched from `site` (or `productionSitemap`). When production has no
 * sitemap (a 404, as before the first deploy), the build warns that nothing was checked, and passes.
 * When it can't be read for any other reason (offline, blocked by bot protection or a login, a
 * server error, or a misconfigured index), the build fails with `strict` (CI builds, which should
 * always reach production), and otherwise warns and passes (local builds, which may be offline).
 *
 * Add it after `@astrojs/sitemap` in `integrations`: hooks run in that order, and this one reads
 * the sitemap that integration writes.
 */
export default function antiLinkrot(
  options: {
    /** The sitemap index's file name, in the build output and on production. */
    sitemapIndex?: string;
    /** Production's sitemap index, when it isn't at `site`. */
    productionSitemap?: string;
    /**
     * Fail the build when production's sitemap can't be read, rather than warn, except when there
     * is none (a 404). Pass true for CI builds.
     */
    strict?: boolean;
  } = {},
): AstroIntegration {
  let astroRedirects: RegExp[] = [];
  let site: URL | undefined;
  let base = '/';

  return {
    name: 'anti-linkrot',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site === undefined ? undefined : new URL(config.site);
        base = config.base;
        astroRedirects = parseAstroRedirects(config.redirects, base);
      },
      'astro:build:done': async ({ dir, logger }) => {
        if (site === undefined) {
          throw new Error("anti-linkrot: set `site` in the Astro config: it's where production's sitemap is fetched from.");
        }
        const outDir = fileURLToPath(dir);
        const indexName = options.sitemapIndex ?? 'sitemap-index.xml';
        const indexUrl = new URL(`${base.endsWith('/') ? base : `${base}/`}${indexName}`, site);
        const productionIndexUrl = options.productionSitemap === undefined ? indexUrl : new URL(options.productionSitemap);

        const current = await collectSitemapPaths(indexUrl, async (url) => {
          const text = await readIfExists(sitemapFile(outDir, url, base));
          return text === undefined ? undefined : { text, url };
        });
        if ('problem' in current) {
          throw new Error(
            `anti-linkrot: the build's sitemap can't be read (${current.problem}). Add @astrojs/sitemap before anti-linkrot in the Astro config.`,
          );
        }

        const production = await fetchProductionPaths(productionIndexUrl);
        if ('problem' in production) {
          if (options.strict === true && production.noIndex !== true) {
            throw new Error(
              [
                `anti-linkrot: couldn't read production's sitemap: ${production.problem}.`,
                'This build is strict (CI), so that fails it: CI should always be able to read production\'s sitemap.',
                'If production blocks CI (bot protection, a login), exempt the sitemap files from it.',
              ].join('\n'),
            );
          }
          logger.warn(`Couldn't read production's sitemap: ${production.problem}. Nothing was checked.`);
          return;
        }

        const redirectsFile = await readIfExists(join(outDir, '_redirects'));
        const redirects = [...parseRedirectsFile(redirectsFile ?? ''), ...astroRedirects];
        const missing: string[] = [];
        for (const path of findMissingPaths(production.paths, current.paths, redirects)) {
          if (!(await isBuilt(outDir, path, base))) missing.push(path);
        }
        if (missing.length > 0) {
          throw new Error(
            [
              `anti-linkrot: ${missing.length} page(s) in production's sitemap are gone, and nothing redirects them:`,
              ...missing.map((path) => `  ${path}`),
              'Add a redirect for each (in public/_redirects, such as "/old-path/ /new-path/ 301"), or bring the page back.',
              'A page that still exists but is only server-rendered now (prerender = false) needs no redirect: add it to the sitemap with customPages instead.',
              "If they were added to main since this branch was made, run `git fetch` and rebase onto origin/main, then push again (re-running a pull request's workflow rebuilds the same merge).",
            ].join('\n'),
          );
        }
        logger.info(`All ${production.paths.length} pages in production's sitemap are still listed or redirected.`);
      },
    },
  };
}
