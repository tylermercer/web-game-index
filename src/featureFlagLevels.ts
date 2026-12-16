/*
 * Each feature flag's rollout level. Kept apart from `featureFlags.ts`, which reads the Astro
 * environment, so scripts that run outside Astro can read the levels too.
 *
 * - `off`: disabled everywhere.
 * - `staging`: enabled on the dev server, in agent builds and on PR deploys; disabled in production.
 * - `production`: enabled everywhere. Once a flag has been here a while, remove it and its checks.
 *
 * Add flags like this:  'new-search': 'staging',
 */
export type FeatureLevel = 'off' | 'staging' | 'production';

export const FLAGS = {} as const satisfies Record<string, FeatureLevel>;

export type FeatureFlag = keyof typeof FLAGS;
