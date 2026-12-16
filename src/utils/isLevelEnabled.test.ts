import { describe, expect, it } from 'vitest';
import isLevelEnabled from './isLevelEnabled';
import type { AppMode } from './getAppMode';

const modes: AppMode[] = ['local', 'claude', 'pr', 'production'];

describe('isLevelEnabled', () => {
  it('turns off features at level off everywhere', () => {
    for (const mode of modes) expect(isLevelEnabled('off', mode)).toBe(false);
  });

  it('turns on features at level production everywhere', () => {
    for (const mode of modes) expect(isLevelEnabled('production', mode)).toBe(true);
  });

  it('turns on features at level staging everywhere but production', () => {
    expect(isLevelEnabled('staging', 'local')).toBe(true);
    expect(isLevelEnabled('staging', 'claude')).toBe(true);
    expect(isLevelEnabled('staging', 'pr')).toBe(true);
    expect(isLevelEnabled('staging', 'production')).toBe(false);
  });
});
