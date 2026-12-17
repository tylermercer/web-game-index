import { describe, expect, it } from 'vitest';
import { absoluteUrl, getBlogPostingSchema, getBreadcrumbSchema, getWebSiteSchema, toJsonLd } from './schema';

const site = new URL('https://example.com');

describe('absoluteUrl', () => {
  it('makes paths absolute and keeps full URLs', () => {
    expect(absoluteUrl('/posts/hello/', site)).toBe('https://example.com/posts/hello/');
    expect(absoluteUrl('https://cdn.example.org/x.png', site)).toBe('https://cdn.example.org/x.png');
  });
});

describe('getWebSiteSchema', () => {
  it('names the site at its root URL', () => {
    expect(getWebSiteSchema({ name: 'My Site', description: 'About things', site })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'My Site',
      description: 'About things',
      url: 'https://example.com/',
    });
  });
});

describe('getBlogPostingSchema', () => {
  it('describes a post with absolute URLs and ISO dates', () => {
    const schema = getBlogPostingSchema({
      title: 'Hello',
      description: 'A first post',
      published: new Date('2025-01-02T03:04:05Z'),
      image: '/og/hello.png',
      url: '/posts/hello/',
      author: { '@type': 'Person', name: 'Ada' },
      site,
    });
    expect(schema).toMatchObject({
      '@type': 'BlogPosting',
      headline: 'Hello',
      image: 'https://example.com/og/hello.png',
      datePublished: '2025-01-02T03:04:05.000Z',
      dateModified: '2025-01-02T03:04:05.000Z',
      author: { name: 'Ada' },
      mainEntityOfPage: { '@id': 'https://example.com/posts/hello/' },
    });
  });

  it('uses the updated date when there is one', () => {
    const schema = getBlogPostingSchema({
      title: 'Hello',
      published: new Date('2025-01-02T00:00:00Z'),
      updated: new Date('2025-02-03T00:00:00Z'),
      url: '/posts/hello/',
      site,
    });
    expect(schema).toMatchObject({ dateModified: '2025-02-03T00:00:00.000Z' });
  });

  it('leaves out dates and the image for a draft without them', () => {
    const schema = getBlogPostingSchema({ title: 'Draft', url: '/posts/draft/', site });
    // Left out rather than set to undefined, which `exactOptionalPropertyTypes` rejects.
    for (const key of ['datePublished', 'dateModified', 'image', 'description', 'author']) {
      expect(schema).not.toHaveProperty(key);
    }
  });
});

describe('getBreadcrumbSchema', () => {
  it('numbers the items from 1 with absolute URLs', () => {
    expect(getBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Posts', path: '/posts/' }], site).itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://example.com/' },
      { '@type': 'ListItem', position: 2, name: 'Posts', item: 'https://example.com/posts/' },
    ]);
  });
});

describe('toJsonLd', () => {
  it('writes one schema as an object and several as an array', () => {
    const a = getWebSiteSchema({ name: 'A', site });
    expect(JSON.parse(toJsonLd([a]))).toMatchObject({ name: 'A' });
    expect(JSON.parse(toJsonLd([a, a]))).toHaveLength(2);
  });

  it("escapes < so a title can't close the script tag", () => {
    const json = toJsonLd([getWebSiteSchema({ name: '</script><b>x', site })]);
    expect(json).not.toContain('</script>');
    expect(JSON.parse(json)).toMatchObject({ name: '</script><b>x' });
  });
});
