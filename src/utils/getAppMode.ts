/**
 * Where the code is running:
 *
 * - `local`: `astro dev`.
 * - `claude`: a build with `CLAUDE_ENV=true`, which coding agents use to check their work.
 * - `pr`: a pull request's preview deploy, built with `IS_PR_DEPLOY=true`.
 * - `production`: any other build.
 */
export type AppMode = 'local' | 'claude' | 'pr' | 'production';

export interface AppModeInputs {
  /** `import.meta.env.DEV` */
  isDev: boolean;
  /** The `CLAUDE_ENV` env var */
  claudeEnv: boolean;
  /** The `IS_PR_DEPLOY` env var */
  prDeploy: boolean;
}

/** Decides the app mode. Earlier checks win: a dev server is always `local`. */
export default function getAppMode({ isDev, claudeEnv, prDeploy }: AppModeInputs): AppMode {
  if (isDev) return 'local';
  if (claudeEnv) return 'claude';
  if (prDeploy) return 'pr';
  return 'production';
}
