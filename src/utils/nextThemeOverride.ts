export type Theme = 'light' | 'dark';

/**
 * Decides what a click on the theme toggle does. There are three states underneath (a stored
 * `light` or `dark` override, or `undefined` to follow the system preference), but the toggle only
 * ever shows light or dark.
 *
 * - If the theme on screen matches the system preference, pin the opposite theme.
 * - Otherwise an override differs from the system, so clear it and follow the system again.
 *
 * Returns the override to store, or `undefined` to remove it.
 */
export default function nextThemeOverride(stored: Theme | undefined, systemTheme: Theme): Theme | undefined {
  const displayed = stored ?? systemTheme;
  if (displayed === systemTheme) {
    return systemTheme === 'dark' ? 'light' : 'dark';
  }
  return undefined;
}
