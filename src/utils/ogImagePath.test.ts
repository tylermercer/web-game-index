import { describe, expect, it } from 'vitest';
import { ogImageParam, ogImagePath } from './ogImagePath';

describe('ogImageParam', () => {
  it.each([
    ['/', 'home'],
    ['', 'home'],
    ['/index.html', 'home'],
    ['/about/', 'about'],
    ['/about', 'about'],
    ['/posts/hello-world/', 'posts/hello-world'],
    ['/posts/hello-world.html', 'posts/hello-world'],
  ])('%s → %s', (pathname, expected) => {
    expect(ogImageParam(pathname)).toBe(expected);
  });
});

describe('ogImagePath', () => {
  it('serves the home page image at /og-images/home.png', () => {
    expect(ogImagePath('/')).toBe('/og-images/home.png');
  });

  it("mirrors the page's path", () => {
    expect(ogImagePath('/posts/hello-world/')).toBe('/og-images/posts/hello-world.png');
  });
});
