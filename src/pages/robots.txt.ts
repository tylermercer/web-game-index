import type { APIRoute } from 'astro';
import robotsTxt from '@utils/robotsTxt';

// Which crawlers are kept out is set in src/utils/robotsTxt.ts.
export const GET: APIRoute = ({ site }) =>
  new Response(robotsTxt({ sitemapUrl: site && new URL('/sitemap-index.xml', site).href }), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
