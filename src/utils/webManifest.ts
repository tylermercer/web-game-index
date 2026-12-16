/**
 * The web app manifest, which browsers read to install the site as an app: its name, colors and
 * icons. The icons are generated from public/favicon.svg by pwa-assets.config.ts.
 */
export const MANIFEST_ICONS = [
  { src: '/pwa-64x64.png', sizes: '64x64', type: 'image/png' },
  { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
  { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
  { src: '/maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
] as const;

export default function webManifest({ name, description, themeColor, backgroundColor }: {
  name: string;
  description: string;
  /** Colors the installed app's title bar. */
  themeColor: string;
  /** Fills the splash screen while the installed app starts. */
  backgroundColor: string;
}) {
  return {
    name,
    short_name: name,
    description,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: themeColor,
    background_color: backgroundColor,
    icons: MANIFEST_ICONS,
  };
}
