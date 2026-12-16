import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import antiLinkrot, {
  collectSitemapPaths,
  findMissingPaths,
  isBuilt,
  parseAstroRedirects,
  parseRedirectsFile,
  sitemapFile,
  sitemapLocs,
} from './antiLinkrot';

describe('sitemapLocs', () => {
  it('reads every <loc> and decodes XML entities', () => {
    const xml = `<?xml version="1.0"?><urlset>
      <url><loc>https://example.com/</loc></url>
      <url><loc> https://example.com/a?b=1&amp;c=2 </loc></url>
    </urlset>`;
    expect(sitemapLocs(xml)).toEqual(['https://example.com/', 'https://example.com/a?b=1&c=2']);
  });
});

describe('sitemapFile', () => {
  it('finds a sitemap in the build output at its path', () => {
    expect(sitemapFile('/out', new URL('https://example.com/sitemap-0.xml'), '/')).toBe('/out/sitemap-0.xml');
  });

  it('strips the base, which the build output leaves out', () => {
    const url = new URL('https://example.com/blog/sitemap-0.xml');
    expect(sitemapFile('/out', url, '/blog')).toBe('/out/sitemap-0.xml');
    expect(sitemapFile('/out', url, '/blog/')).toBe('/out/sitemap-0.xml');
  });
});

describe('collectSitemapPaths', () => {
  const files: Record<string, string> = {
    'https://example.com/sitemap-index.xml':
      '<sitemapindex><sitemap><loc>https://example.com/sitemap-0.xml</loc></sitemap>' +
      '<sitemap><loc>https://other.example/sitemap.xml</loc></sitemap></sitemapindex>',
    'https://example.com/sitemap-0.xml': '<urlset><url><loc>https://example.com/b/</loc></url><url><loc>https://example.com/a/</loc></url></urlset>',
  };
  const read = async (url: URL) => {
    const text = files[url.href];
    return text === undefined ? undefined : { text, url };
  };

  it("collects the sorted paths of the index's sitemaps, skipping other origins", async () => {
    expect(await collectSitemapPaths(new URL('https://example.com/sitemap-index.xml'), read)).toEqual({ paths: ['/a/', '/b/'] });
  });

  it("says why when the index can't be read or lists no sitemaps", async () => {
    expect(await collectSitemapPaths(new URL('https://example.com/missing.xml'), read)).toEqual({
      problem: "there's no sitemap at https://example.com/missing.xml",
      noIndex: true,
    });
    const notASitemap = async (url: URL) => ({ text: '<html>Not found</html>', url });
    expect(await collectSitemapPaths(new URL('https://example.com/x.xml'), notASitemap)).toEqual({
      problem: expect.stringContaining("isn't a sitemap"),
    });
  });

  it('says so, rather than finding no pages, when every sitemap is on another origin', async () => {
    const elsewhere = async (url: URL) => ({ text: '<sitemapindex><sitemap><loc>https://old.example/sitemap-0.xml</loc></sitemap></sitemapindex>', url });
    expect(await collectSitemapPaths(new URL('https://example.com/sitemap-index.xml'), elsewhere)).toEqual({
      problem: expect.stringContaining('lists no sitemaps on https://example.com, only on https://old.example'),
    });
  });

  it('counts sitemaps on the origin asked for when the index redirects to another', async () => {
    // site is example.com, and production redirects it to www: the sitemaps still name example.com.
    const apex: Record<string, string> = {
      'https://www.example.com/sitemap-index.xml': '<sitemapindex><sitemap><loc>https://example.com/sitemap-0.xml</loc></sitemap></sitemapindex>',
      'https://www.example.com/sitemap-0.xml': '<urlset><url><loc>https://example.com/a/</loc></url></urlset>',
    };
    const redirecting = async (url: URL) => {
      const final = new URL(url.pathname, 'https://www.example.com');
      const text = apex[final.href];
      return text === undefined ? undefined : { text, url: final };
    };
    expect(await collectSitemapPaths(new URL('https://example.com/sitemap-index.xml'), redirecting)).toEqual({
      paths: ['/a/'],
    });
  });

  it("reads a plain sitemap's own pages", async () => {
    const plain = async (url: URL) => ({ text: '<urlset><url><loc>https://example.com/b/</loc></url><url><loc>https://example.com/</loc></url></urlset>', url });
    expect(await collectSitemapPaths(new URL('https://example.com/sitemap.xml'), plain)).toEqual({ paths: ['/', '/b/'] });
  });

  it('decodes percent-encoded paths', async () => {
    const plain = async (url: URL) => ({ text: '<urlset><url><loc>https://example.com/caf%C3%A9/</loc></url></urlset>', url });
    expect(await collectSitemapPaths(new URL('https://example.com/sitemap.xml'), plain)).toEqual({ paths: ['/café/'] });
  });

  it('takes the origin the index was redirected to', async () => {
    const www: Record<string, string> = {
      'https://www.example.com/sitemap-index.xml': '<sitemapindex><sitemap><loc>https://www.example.com/sitemap-0.xml</loc></sitemap></sitemapindex>',
      'https://www.example.com/sitemap-0.xml': '<urlset><url><loc>https://www.example.com/a/</loc></url></urlset>',
    };
    const redirecting = async (url: URL) => {
      const final = new URL(url.pathname, 'https://www.example.com');
      const text = www[final.href];
      return text === undefined ? undefined : { text, url: final };
    };
    expect(await collectSitemapPaths(new URL('https://example.com/sitemap-index.xml'), redirecting)).toEqual({ paths: ['/a/'] });
  });
});

describe('isBuilt', () => {
  let outDir: string;

  beforeEach(async () => {
    outDir = await mkdtemp(join(tmpdir(), 'anti-linkrot-built-'));
    await mkdir(join(outDir, 'dir-page'));
    await writeFile(join(outDir, 'dir-page', 'index.html'), '');
    await writeFile(join(outDir, 'file-page.html'), '');
    await writeFile(join(outDir, 'index.html'), '');
  });

  afterEach(async () => {
    await rm(outDir, { recursive: true, force: true });
  });

  it('finds pages built as <path>/index.html or <path>.html', async () => {
    expect(await isBuilt(outDir, '/dir-page/', '/')).toBe(true);
    expect(await isBuilt(outDir, '/dir-page', '/')).toBe(true);
    expect(await isBuilt(outDir, '/file-page', '/')).toBe(true);
    expect(await isBuilt(outDir, '/', '/')).toBe(true);
    expect(await isBuilt(outDir, '/gone/', '/')).toBe(false);
  });

  it('strips the base, which the build output leaves out', async () => {
    expect(await isBuilt(outDir, '/blog/dir-page/', '/blog')).toBe(true);
  });

  it('finds a page with a non-ASCII path', async () => {
    await mkdir(join(outDir, 'café'));
    await writeFile(join(outDir, 'café', 'index.html'), '');
    expect(await isBuilt(outDir, '/café/', '/')).toBe(true);
  });
});

describe('parseRedirectsFile', () => {
  const matches = (file: string, path: string) => parseRedirectsFile(file).some((pattern) => pattern.test(path));

  it('matches a source path exactly', () => {
    const file = '/old/ /new/ 301';
    expect(matches(file, '/old/')).toBe(true);
    expect(matches(file, '/old')).toBe(false);
    expect(matches(file, '/old/more/')).toBe(false);
  });

  it('skips comments, blank lines and full URL sources', () => {
    const file = '# /commented/ /x/\n\n  https://example.com/abs/ /x/\n/real/ /x/';
    expect(matches(file, '/commented/')).toBe(false);
    expect(matches(file, '/abs/')).toBe(false);
    expect(matches(file, '/real/')).toBe(true);
  });

  it('matches anything for a splat and one segment for a placeholder', () => {
    expect(matches('/blog/* /posts/:splat 301', '/blog/2024/hello/')).toBe(true);
    expect(matches('/tags/:tag/ /topics/:tag/', '/tags/astro/')).toBe(true);
    expect(matches('/tags/:tag/ /topics/:tag/', '/tags/astro/page/2/')).toBe(false);
  });

  it('skips rules that rewrite or answer rather than redirect', () => {
    expect(matches('/* /index.html 200', '/gone/')).toBe(false);
    expect(matches('/* /index.html 200!', '/gone/')).toBe(false);
    expect(matches('/old/ /404.html 404', '/old/')).toBe(false);
    expect(matches('/old/ /new/', '/old/')).toBe(true);
    expect(matches('/old/ /new/ 308', '/old/')).toBe(true);
    expect(matches('/old/ /new/ 301!', '/old/')).toBe(true);
  });

  it('treats regex characters in a source literally', () => {
    expect(matches('/a.b/ /c/', '/axb/')).toBe(false);
    expect(matches('/a.b/ /c/', '/a.b/')).toBe(true);
  });
});

describe('parseAstroRedirects', () => {
  const matches = (redirects: Record<string, unknown>, path: string) =>
    parseAstroRedirects(redirects).some((pattern) => pattern.test(path));

  it('matches a route with or without its trailing slash', () => {
    expect(matches({ '/old': '/new' }, '/old/')).toBe(true);
    expect(matches({ '/old/': '/new' }, '/old')).toBe(true);
    expect(matches({ '/old': '/new' }, '/older/')).toBe(false);
  });

  it('matches one segment for [param] and any for [...rest]', () => {
    expect(matches({ '/blog/[slug]': '/posts/[slug]' }, '/blog/hello/')).toBe(true);
    expect(matches({ '/blog/[slug]': '/posts/[slug]' }, '/blog/a/b/')).toBe(false);
    expect(matches({ '/docs/[...rest]': '/guide/[...rest]' }, '/docs/a/b/')).toBe(true);
  });

  it('adds the base, which routes leave out', () => {
    const patterns = parseAstroRedirects({ '/old': '/new' }, '/blog/');
    expect(patterns.some((pattern) => pattern.test('/blog/old/'))).toBe(true);
    expect(patterns.some((pattern) => pattern.test('/old/'))).toBe(false);
  });
});

describe('findMissingPaths', () => {
  it('reports paths in neither the new sitemap nor a redirect', () => {
    const previous = ['/', '/kept/', '/moved/', '/gone/'];
    expect(findMissingPaths(previous, ['/', '/kept/'], parseRedirectsFile('/moved/ /elsewhere/'))).toEqual(['/gone/']);
  });

  it('matches redirects written decoded or percent-encoded', () => {
    expect(findMissingPaths(['/café/'], [], parseRedirectsFile('/café/ /coffee/'))).toEqual([]);
    expect(findMissingPaths(['/café/'], [], parseRedirectsFile('/caf%C3%A9/ /coffee/'))).toEqual([]);
  });

  it("doesn't report a page that only gained or lost its trailing slash", () => {
    expect(findMissingPaths(['/a/', '/b'], ['/a', '/b/'], [])).toEqual([]);
  });
});

describe('antiLinkrot', () => {
  let outDir: string;

  beforeEach(async () => {
    outDir = await mkdtemp(join(tmpdir(), 'anti-linkrot-'));
    // Production can't be reached unless a test serves it.
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')));
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    await rm(outDir, { recursive: true, force: true });
  });

  const sitemapFiles = (origin: string, paths: string[]) => ({
    index: `<sitemapindex><sitemap><loc>${origin}/sitemap-0.xml</loc></sitemap></sitemapindex>`,
    sitemap: `<urlset>${paths.map((path) => `<url><loc>${origin}${path}</loc></url>`).join('')}</urlset>`,
  });

  /** Writes the build's sitemap. */
  async function writeSitemap(paths: string[], origin = 'https://example.com') {
    const { index, sitemap } = sitemapFiles(origin, paths);
    await writeFile(join(outDir, 'sitemap-index.xml'), index);
    await writeFile(join(outDir, 'sitemap-0.xml'), sitemap);
  }

  /** Serves `paths` as production's sitemap. */
  function serveProduction(paths: string[], indexName = 'sitemap-index.xml') {
    const { index, sitemap } = sitemapFiles('https://example.com', paths);
    const files: Record<string, string> = {
      [`https://example.com/${indexName}`]: index,
      'https://example.com/sitemap-0.xml': sitemap,
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: URL) => {
        const body = files[url.href];
        return body === undefined ? new Response('Not found', { status: 404 }) : new Response(body);
      }),
    );
  }

  async function build(
    options: Parameters<typeof antiLinkrot>[0] = {},
    config: { redirects?: Record<string, unknown>; site?: string } = {},
  ) {
    const integration = antiLinkrot(options);
    const info = vi.fn();
    const warn = vi.fn();
    // Only the parts of the hooks' options the integration uses.
    const fullConfig = { redirects: {}, site: 'https://example.com', base: '/', ...config };
    integration.hooks['astro:config:done']?.({ config: fullConfig } as never);
    await integration.hooks['astro:build:done']?.({ dir: pathToFileURL(`${outDir}/`), logger: { info, warn } } as never);
    return { info, warn };
  }

  it("passes when every page in production's sitemap is still listed", async () => {
    serveProduction(['/', '/kept/']);
    await writeSitemap(['/', '/kept/', '/new/']);
    const { info, warn } = await build();
    expect(info).toHaveBeenCalledWith(expect.stringContaining("All 2 pages in production's sitemap"));
    expect(warn).not.toHaveBeenCalled();
  });

  it('fails when a page disappears without a redirect, and says to rebase', async () => {
    serveProduction(['/', '/gone/']);
    await writeSitemap(['/']);
    await expect(build()).rejects.toThrow(/production's sitemap[\s\S]*\/gone\/[\s\S]*rebase onto origin\/main/);
  });

  it('passes when the missing page is redirected in _redirects', async () => {
    serveProduction(['/', '/moved/']);
    await writeSitemap(['/', '/new/']);
    await writeFile(join(outDir, '_redirects'), '/moved/ /new/ 301\n');
    await build();
  });

  it("passes when the missing page is redirected in the Astro config's redirects", async () => {
    serveProduction(['/', '/moved/']);
    await writeSitemap(['/']);
    await build({}, { redirects: { '/moved': '/' } });
  });

  it("doesn't count a page that's still built but no longer in the sitemap as missing", async () => {
    serveProduction(['/', '/unlisted/']);
    await writeSitemap(['/']);
    await mkdir(join(outDir, 'unlisted'));
    await writeFile(join(outDir, 'unlisted', 'index.html'), '');
    await build();
  });

  it("warns that nothing was checked when production can't be reached", async () => {
    await writeSitemap(['/']);
    const { warn } = await build();
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/couldn't reach https:\/\/example\.com\/sitemap-index\.xml[\s\S]*Nothing was checked/));
  });

  it("warns that nothing was checked when production doesn't serve a sitemap", async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('Not found', { status: 404 })));
    await writeSitemap(['/']);
    const { warn } = await build();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Nothing was checked'));
  });

  describe('with strict', () => {
    const strict = { strict: true };

    it("fails when production can't be reached", async () => {
      await writeSitemap(['/']);
      await expect(build(strict)).rejects.toThrow(/couldn't reach[\s\S]*strict/);
    });

    it('fails when production answers with an error, such as bot protection\'s 403', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => new Response('Forbidden', { status: 403 })));
      await writeSitemap(['/']);
      await expect(build(strict)).rejects.toThrow(/HTTP 403/);
    });

    it("fails when production's index lists no sitemaps on its origin", async () => {
      const index = '<sitemapindex><sitemap><loc>https://old.example/sitemap-0.xml</loc></sitemap></sitemapindex>';
      vi.stubGlobal('fetch', vi.fn(async () => new Response(index)));
      await writeSitemap(['/']);
      await expect(build(strict)).rejects.toThrow(/lists no sitemaps on https:\/\/example\.com/);
    });

    it('fails when a sitemap the index lists is missing', async () => {
      const index = '<sitemapindex><sitemap><loc>https://example.com/sitemap-0.xml</loc></sitemap></sitemapindex>';
      vi.stubGlobal(
        'fetch',
        vi.fn(async (url: URL) => (url.pathname === '/sitemap-index.xml' ? new Response(index) : new Response('', { status: 404 }))),
      );
      await writeSitemap(['/']);
      await expect(build(strict)).rejects.toThrow(/couldn't read https:\/\/example\.com\/sitemap-0\.xml/);
    });

    it('only warns when production has no sitemap at all, as before the first deploy', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => new Response('Not found', { status: 404 })));
      await writeSitemap(['/']);
      const { warn } = await build(strict);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("there's no sitemap at https://example.com/sitemap-index.xml"));
    });
  });

  it("warns, without strict, when production answers with an error", async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('Forbidden', { status: 403 })));
    await writeSitemap(['/']);
    const { warn } = await build();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('HTTP 403'));
  });

  it('fetches production\'s sitemap from productionSitemap when given', async () => {
    serveProduction(['/', '/live/']);
    await writeSitemap(['/'], 'https://staging.example.com');
    const result = build({ productionSitemap: 'https://example.com/sitemap-index.xml' }, { site: 'https://staging.example.com' });
    await expect(result).rejects.toThrow(/\/live\//);
  });

  it('reads a sitemap index with another name, in the build and on production', async () => {
    serveProduction(['/', '/live/'], 'pages-index.xml');
    const { index, sitemap } = sitemapFiles('https://example.com', ['/']);
    await writeFile(join(outDir, 'pages-index.xml'), index);
    await writeFile(join(outDir, 'sitemap-0.xml'), sitemap);
    await expect(build({ sitemapIndex: 'pages-index.xml' })).rejects.toThrow(/\/live\//);
  });

  it('skips sitemaps the build\'s index lists on other origins', async () => {
    serveProduction(['/']);
    await writeFile(
      join(outDir, 'sitemap-index.xml'),
      '<sitemapindex><sitemap><loc>https://example.com/sitemap-0.xml</loc></sitemap>' +
        '<sitemap><loc>https://other.example/sitemap.xml</loc></sitemap></sitemapindex>',
    );
    await writeFile(join(outDir, 'sitemap-0.xml'), '<urlset><url><loc>https://example.com/</loc></url></urlset>');
    await build();
  });

  it('fails when the build has no sitemap', async () => {
    await expect(build()).rejects.toThrow(/sitemap-index\.xml/);
  });
});
