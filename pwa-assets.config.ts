import {
  defineConfig,
  minimal2023Preset as preset,
} from '@vite-pwa/assets-generator/config';

/** Behind the yellow cheese on icons that can't be transparent. */
const ICON_BACKGROUND = '#ffffff';

/**
 * Generates favicon.ico, the web app manifest's icons and the Apple touch icon from
 * public/favicon.svg, next to it in public/. Run `pnpm generate-pwa-assets` after changing the SVG
 * and commit the results. The file names are referenced in src/pages/site.webmanifest.ts and
 * src/layouts/Base.astro.
 */
export default defineConfig({
  headLinkOptions: {
    preset: '2023',
  },
  preset: {
    ...preset,
    // The SVG fills its square, so the icons that browsers show as is keep it edge to edge.
    transparent: {
      ...preset.transparent,
      padding: 0,
    },
    // Android launchers show only the middle two thirds of a maskable icon (72 of its 108dp)
    // before masking it. The cheese nearly fills its square, so pad it to stay in that area.
    maskable: {
      ...preset.maskable,
      padding: 0.45,
      resizeOptions: {
        ...preset.maskable.resizeOptions,
        background: ICON_BACKGROUND,
      },
    },
    apple: {
      ...preset.apple,
      padding: 0.15,
      resizeOptions: {
        ...preset.apple.resizeOptions,
        background: ICON_BACKGROUND,
      },
    },
  },
  images: ['public/favicon.svg'],
});
