import { describe, expect, it } from 'vitest';
import nextThemeOverride from './nextThemeOverride';

describe('nextThemeOverride', () => {
  it('pins the opposite theme when following the system', () => {
    expect(nextThemeOverride(undefined, 'light')).toBe('dark');
    expect(nextThemeOverride(undefined, 'dark')).toBe('light');
  });

  it('pins the opposite theme when the override matches the system', () => {
    expect(nextThemeOverride('light', 'light')).toBe('dark');
    expect(nextThemeOverride('dark', 'dark')).toBe('light');
  });

  it('goes back to following the system when the override differs from it', () => {
    expect(nextThemeOverride('dark', 'light')).toBeUndefined();
    expect(nextThemeOverride('light', 'dark')).toBeUndefined();
  });
});
