import { describe, expect, it } from 'vitest';
import getAppMode from './getAppMode';

const none = { isDev: false, claudeEnv: false, prDeploy: false };

describe('getAppMode', () => {
  it('is production when nothing is set', () => {
    expect(getAppMode(none)).toBe('production');
  });

  it('is local on the dev server, whatever else is set', () => {
    expect(getAppMode({ isDev: true, claudeEnv: true, prDeploy: true })).toBe('local');
  });

  it('is claude for agent builds, even on a PR deploy', () => {
    expect(getAppMode({ ...none, claudeEnv: true })).toBe('claude');
    expect(getAppMode({ ...none, claudeEnv: true, prDeploy: true })).toBe('claude');
  });

  it('is pr for PR deploys', () => {
    expect(getAppMode({ ...none, prDeploy: true })).toBe('pr');
  });
});
