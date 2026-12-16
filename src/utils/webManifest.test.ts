// @vitest-environment node
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import webManifest, { MANIFEST_ICONS } from './webManifest';

describe('webManifest', () => {
  const manifest = webManifest({ name: 'My Site', description: 'About things', themeColor: '#123456', backgroundColor: '#ffffff' });

  it('names the app and sets its colors', () => {
    expect(manifest).toMatchObject({
      name: 'My Site',
      short_name: 'My Site',
      description: 'About things',
      start_url: '/',
      display: 'standalone',
      theme_color: '#123456',
      background_color: '#ffffff',
    });
  });

  it('includes a maskable icon', () => {
    expect(manifest.icons.some((icon) => 'purpose' in icon && icon.purpose === 'maskable')).toBe(true);
  });

  it('lists only icons that exist in public/', () => {
    for (const icon of MANIFEST_ICONS) {
      expect(existsSync(new URL(`../../public${icon.src}`, import.meta.url)), icon.src).toBe(true);
    }
  });
});
