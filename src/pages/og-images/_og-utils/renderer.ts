import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { getFileSystemBufferCache } from 'lib/cache/BufferCache';
import OgImageRenderer from 'lib/og-image/OgImageRenderer';
import { generateRadixColors } from 'lib/plugins/sass/radix-ui-colors/generateRadixColors';
import { OG_IMAGE_DIMENSIONS } from '@utils/ogImagePath';
import { SITE_NAME, THEME_COLOR } from '../../../site';
import OgImage from './OgImage.astro';
// The template's source goes into each image's cache key, so editing it renders the images again.
import templateSource from './OgImage.astro?raw';

// Satori reads .woff, .ttf and .otf, but not the .woff2 the site loads, so the images use
// Fontsource's static files, read from node_modules when the images are rendered at build time.
const require = createRequire(import.meta.url);
const font = (file: string) => readFileSync(require.resolve(`@fontsource/quicksand/files/${file}`));

/** The same as `$grayColor` in src/styles/theme.scss. */
const GRAY_COLOR = '#526488';

const { accentScale, grayScale } = generateRadixColors({
  appearance: 'light',
  accent: THEME_COLOR,
  gray: GRAY_COLOR,
  background: '#ffffff',
});

/**
 * The site's light theme colors, by the custom properties they stand for. Images can't follow the
 * reader's theme, so they're light.
 */
export const OG_IMAGE_COLORS = {
  gray1: grayScale[0],
  gray2: grayScale[1],
  gray6: grayScale[5],
  gray11: grayScale[10],
  gray12: grayScale[11],
  primary9: accentScale[8],
};

/**
 * Renders the Open Graph images with OgImage.astro, caching each in assets-cache/og-images (which CI
 * keeps between builds and prunes) until its text, the template, the site's name or its colors
 * change.
 */
const renderer = new OgImageRenderer(getFileSystemBufferCache('og-images', './assets-cache/'), {
  component: OgImage,
  keySlug: 'og',
  dimensions: OG_IMAGE_DIMENSIONS,
  fonts: [
    { name: 'Quicksand', data: font('quicksand-latin-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'Quicksand', data: font('quicksand-latin-700-normal.woff'), weight: 700, style: 'normal' },
  ],
  images: {},
});

/** The PNG response for one page's image. */
export function renderOgImage({ title, description }: { title: string; description: string }) {
  return renderer.renderOgImage({
    options: {
      props: { title, description, siteName: SITE_NAME, colors: OG_IMAGE_COLORS, templateSource },
    },
  });
}
