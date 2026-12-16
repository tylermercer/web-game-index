import { afterEach, describe, expect, it } from 'vitest';
import syncThemeColorMeta, { THEME_COLOR_PROPERTY } from './syncThemeColorMeta';

function themeColorMetas() {
  return document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
}

describe('syncThemeColorMeta', () => {
  afterEach(() => {
    document.head.innerHTML = '';
    document.documentElement.removeAttribute('style');
  });

  it('creates the meta tag with the background color', () => {
    document.documentElement.style.setProperty(THEME_COLOR_PROPERTY, '#fcfcfd');
    syncThemeColorMeta();
    expect([...themeColorMetas()].map((m) => m.content)).toEqual(['#fcfcfd']);
  });

  it('updates the existing meta tag when the theme changes', () => {
    document.documentElement.style.setProperty(THEME_COLOR_PROPERTY, '#fcfcfd');
    syncThemeColorMeta();
    document.documentElement.style.setProperty(THEME_COLOR_PROPERTY, '#111113');
    syncThemeColorMeta();
    expect([...themeColorMetas()].map((m) => m.content)).toEqual(['#111113']);
  });

  it('does nothing until the color is set', () => {
    syncThemeColorMeta();
    expect(themeColorMetas()).toHaveLength(0);
  });
});
