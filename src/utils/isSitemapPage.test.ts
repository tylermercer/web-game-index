import { describe, expect, it } from 'vitest';
import isSitemapPage from './isSitemapPage';

describe('isSitemapPage', () => {
  it('lists ordinary pages', () => {
    expect(isSitemapPage('https://example.com/')).toBe(true);
    expect(isSitemapPage('https://example.com/posts/hello/')).toBe(true);
  });

  it('leaves out unlisted pages and the pages under them', () => {
    expect(isSitemapPage('https://example.com/404')).toBe(false);
    expect(isSitemapPage('https://example.com/404/')).toBe(false);
  });

  it("doesn't leave out pages that only start with the same letters", () => {
    expect(isSitemapPage('https://example.com/4040/')).toBe(true);
  });
});
