import { describe, expect, it } from 'vitest';
import robotsTxt from './robotsTxt';

describe('robotsTxt', () => {
  it('disallows each blocked crawler and allows everyone else', () => {
    expect(robotsTxt({ blocked: ['GPTBot', 'CCBot'] })).toBe(
      'User-agent: GPTBot\nDisallow: /\n\nUser-agent: CCBot\nDisallow: /\n\nUser-agent: *\nAllow: /\n',
    );
  });

  it('allows every crawler when none are blocked', () => {
    expect(robotsTxt({ blocked: [] })).toBe('User-agent: *\nAllow: /\n');
  });

  it('links the sitemap', () => {
    expect(robotsTxt({ blocked: [], sitemapUrl: 'https://example.com/sitemap-index.xml' })).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://example.com/sitemap-index.xml\n',
    );
  });
});
