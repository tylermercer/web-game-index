import type { AstroIntegration } from 'astro';

/** The dev server's address under the site's own name, such as `http://web-game-index.localhost:4321/`. */
export function devUrl(name: string, port: number): string {
  return `http://${name}.localhost:${port}/`;
}

/**
 * Prints the dev server's address as `<name>.localhost`. Browsers send `*.localhost` to this
 * machine, and treat each name as its own site, so this project's cookies and storage (such as the
 * theme choice) stay separate from other projects that use the same port. The server is still
 * bound as usual, so `localhost` keeps working, including on systems whose resolver doesn't know
 * `*.localhost`.
 */
export default function devHostname(name: string): AstroIntegration {
  return {
    name: 'dev-hostname',
    hooks: {
      'astro:server:start': ({ address, logger }) => {
        logger.info(`Open ${devUrl(name, address.port)} to keep this site's cookies and storage separate from other projects.`);
      },
    },
  };
}
