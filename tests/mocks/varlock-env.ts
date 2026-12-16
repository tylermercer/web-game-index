// Stands in for Varlock's `varlock/env` module in Vitest (see vitest.config.ts), with the defaults
// from .env.schema. Tests that need other values can mock it with
// `vi.mock('varlock/env', () => ({ ENV: { ... } }))`.
export const ENV = {
  PUBLIC_COMMIT_HASH: undefined as string | undefined,
  IS_PR_DEPLOY: false,
  CLAUDE_ENV: false,
} as const;
