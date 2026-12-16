// Types for the `cloudflare:workers` module, which server code imports bindings and secrets from:
// `import { env } from 'cloudflare:workers'`. The Cloudflare adapter doesn't declare it, and
// `wrangler types --include-runtime=false` leaves it out with the rest of the Workers runtime
// types (see the "types" script in package.json). `Env` is the type `wrangler types` generates in
// worker-configuration.d.ts from wrangler.jsonc and .env.schema (`varlock-wrangler types`).
declare module 'cloudflare:workers' {
  export const env: Env;
}
