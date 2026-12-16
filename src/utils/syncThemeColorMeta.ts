/** The custom property whose color the browser's UI should match: the page background. */
export const THEME_COLOR_PROPERTY = '--gray-1';

/**
 * Sets `<meta name="theme-color">` (which colors the browser's toolbar and status bar on mobile)
 * to the page's background color as the stylesheet currently resolves it, so it follows the
 * theme, whether that comes from the system setting or the theme toggle. Reading the color from
 * the page keeps it in step with `src/styles/theme.scss` without repeating its colors here.
 *
 * Creates the meta tag if it's missing. Does nothing if the property isn't set, such as before
 * the stylesheet has loaded.
 */
export default function syncThemeColorMeta(doc: Document = document): void {
  const color = doc.defaultView
    ?.getComputedStyle(doc.documentElement)
    .getPropertyValue(THEME_COLOR_PROPERTY)
    .trim();
  if (!color) return;

  let meta = doc.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = doc.createElement('meta');
    meta.name = 'theme-color';
    doc.head.append(meta);
  }
  meta.content = color;
}
