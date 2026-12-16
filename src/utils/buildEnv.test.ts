import { describe, expect, it } from 'vitest';
import { isCiBuild, isClaudeBuild, isPrDeployBuild, isStrictLinkCheckBuild } from './buildEnv';

describe('isPrDeployBuild', () => {
  it('is true when IS_PR_DEPLOY is set', () => {
    expect(isPrDeployBuild({ IS_PR_DEPLOY: 'true' })).toBe(true);
    expect(isPrDeployBuild({ IS_PR_DEPLOY: '1' })).toBe(true);
  });

  it('is false when IS_PR_DEPLOY is unset, empty or "false"', () => {
    expect(isPrDeployBuild({})).toBe(false);
    expect(isPrDeployBuild({ IS_PR_DEPLOY: '' })).toBe(false);
    expect(isPrDeployBuild({ IS_PR_DEPLOY: 'false' })).toBe(false);
  });
});

describe('isClaudeBuild', () => {
  it('is true when CLAUDE_ENV is set', () => {
    expect(isClaudeBuild({ CLAUDE_ENV: 'true' })).toBe(true);
  });

  it('is false when CLAUDE_ENV is unset or "false"', () => {
    expect(isClaudeBuild({})).toBe(false);
    expect(isClaudeBuild({ CLAUDE_ENV: 'false' })).toBe(false);
  });
});

describe('isCiBuild', () => {
  it('is true when CI is set', () => {
    expect(isCiBuild({ CI: 'true' })).toBe(true);
    expect(isCiBuild({ CI: '1' })).toBe(true);
  });

  it('is false when CI is unset, empty or "false"', () => {
    expect(isCiBuild({})).toBe(false);
    expect(isCiBuild({ CI: '' })).toBe(false);
    expect(isCiBuild({ CI: 'false' })).toBe(false);
  });
});

describe('isStrictLinkCheckBuild', () => {
  it('is true for CI builds', () => {
    expect(isStrictLinkCheckBuild({ CI: 'true' })).toBe(true);
    expect(isStrictLinkCheckBuild({ CI: 'true', ANTI_LINKROT_STRICT: '' })).toBe(true);
  });

  it('is false locally, for agents, and when ANTI_LINKROT_STRICT is "false"', () => {
    expect(isStrictLinkCheckBuild({})).toBe(false);
    expect(isStrictLinkCheckBuild({ CI: 'true', CLAUDE_ENV: 'true' })).toBe(false);
    expect(isStrictLinkCheckBuild({ CI: 'true', ANTI_LINKROT_STRICT: 'false' })).toBe(false);
  });
});
