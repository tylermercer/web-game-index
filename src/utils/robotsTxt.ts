/**
 * Crawlers that `robots.txt` asks to stay away. Empty, so every crawler is let in. To keep out those
 * that collect pages to train AI models, see Astroflare's recipe 0020-robots-ai-crawlers.
 */
export const BLOCKED_CRAWLERS: readonly string[] = [];

/** The text of `robots.txt`: every crawler may crawl everything, except those in `blocked`. */
export default function robotsTxt({ blocked = BLOCKED_CRAWLERS, sitemapUrl }: {
  blocked?: readonly string[];
  /** Full URL of the sitemap, if the site has one. */
  sitemapUrl?: string | undefined;
} = {}): string {
  const groups = [
    ...blocked.map((agent) => `User-agent: ${agent}\nDisallow: /`),
    'User-agent: *\nAllow: /',
  ];
  if (sitemapUrl) groups.push(`Sitemap: ${sitemapUrl}`);
  return groups.join('\n\n') + '\n';
}
