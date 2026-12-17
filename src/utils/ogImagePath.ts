/** The size of every generated Open Graph image, as `Base.astro` states it in `og:image:width` and `og:image:height`. */
export const OG_IMAGE_DIMENSIONS = { width: 1200, height: 630 } as const;

/**
 * The `[...page]` parameter of a page's generated Open Graph image (`src/pages/og-images/`): the
 * page's path without its slashes, or `home` for the home page.
 */
export function ogImageParam(pathname: string): string {
  const trimmed = pathname.replace(/^\/+|\/+$/g, '').replace(/\.html$/, '');
  return trimmed === '' || trimmed === 'index' ? 'home' : trimmed;
}

/**
 * Where a page's generated Open Graph image is served: `/og-images/home.png` for the home page,
 * `/og-images/posts/hello.png` for `/posts/hello/`.
 */
export function ogImagePath(pathname: string): string {
  return `/og-images/${ogImageParam(pathname)}.png`;
}
