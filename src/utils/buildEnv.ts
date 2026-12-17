/**
 * `process.env`-based environment checks for `astro.config.ts`, where `./env` doesn't work
 * (`import.meta.env.DEV` isn't set while the config loads). Everywhere else, use `./env`.
 */

type Env = Record<string, string | undefined>;

/** True when the variable is set to anything except an empty string or "false". */
function isSet(value: string | undefined): boolean {
  return Boolean(value && value !== 'false');
}

/** True when CI is building (`CI`, which GitHub Actions always sets). */
export function isCiBuild(env: Env = process.env): boolean {
  return isSet(env['CI']);
}

/**
 * True when the anti-linkrot check should fail the build if production's sitemap can't be read:
 * CI builds (which should always reach production), except an agent's (`CLAUDE_ENV`), and except
 * when `ANTI_LINKROT_STRICT` is "false", which lets a deploy through while production's sitemap
 * is down. Set that only for as long as the outage lasts.
 */
export function isStrictLinkCheckBuild(env: Env = process.env): boolean {
  return isCiBuild(env) && !isClaudeBuild(env) && env['ANTI_LINKROT_STRICT'] !== 'false';
}

/** True when building a pull request's preview deploy (`IS_PR_DEPLOY`). */
export function isPrDeployBuild(env: Env = process.env): boolean {
  return isSet(env['IS_PR_DEPLOY']);
}

/** True when a coding agent is building to check its work (`CLAUDE_ENV`). */
export function isClaudeBuild(env: Env = process.env): boolean {
  return isSet(env['CLAUDE_ENV']);
}
