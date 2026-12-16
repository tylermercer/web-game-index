/**
 * Paths of pages that are kept out of search engines (they pass `noindex` to Base.astro), so the
 * sitemap leaves them out too. A path here also covers the pages under it.
 */
export const UNLISTED_PATHS = ['/404'];

/** Whether the page at `url` belongs in the sitemap. Used by `@astrojs/sitemap` in astro.config.ts. */
export default function isSitemapPage(url: string): boolean {
  const { pathname } = new URL(url);
  return !UNLISTED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
