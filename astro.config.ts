import { defineConfig } from 'astro/config';
import varlock from '@varlock/astro-integration';
import { FontaineTransform } from 'fontaine';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import vue from '@astrojs/vue';
import { generateRadixColorsSassFunctions } from "./lib/plugins/sass/radix-ui-colors/generateRadixColorsSassCustomFunction";
import { markdownOptions } from './src/markdownOptions.ts';
import isSitemapPage from './src/utils/isSitemapPage.ts';
import devHostname from './src/integrations/devHostname.ts';
import antiLinkrot from './src/integrations/antiLinkrot.ts';
import { isStrictLinkCheckBuild } from './src/utils/buildEnv.ts';

// https://astro.build/config
export default defineConfig({
  // The site's address, which canonical, sitemap and Open Graph URLs start with.
  site: 'https://webgames.mercer.dev',
  integrations: [
    // Loads and checks the environment variables declared in .env.schema, and gives code typed
    // access to them with `import { ENV } from 'varlock/env'`.
    varlock(),
    // Writes sitemap-index.xml, which robots.txt links to. Pages kept out of search engines are
    // listed in src/utils/isSitemapPage.ts.
    sitemap({ filter: isSitemapPage }),
    // Fails the build if a page in production's sitemap (fetched from `site`) is now neither in the
    // sitemap nor redirected, so links to it don't break. Must come after sitemap(). CI builds are
    // strict: they fail if production's sitemap can't be read, where local builds only warn.
    antiLinkrot({ strict: isStrictLinkCheckBuild() }),
    // Prints the dev server's address as web-game-index.localhost, so this site's cookies and storage
    // don't mix with other projects'.
    devHostname('web-game-index'),
    // The filterable list of games (src/components/Games.vue).
    vue(),
  ],
  markdown: {
    // Sätteri, a fast Markdown processor written in Rust. Its options (and any plugins) are in
    // src/markdownOptions.ts.
    processor: satteri(markdownOptions),
  },
  vite: {
    plugins: [
      // Adds size-adjusted local fallback faces ("Quicksand Variable fallback") for the web fonts,
      // so text doesn't shift when they load. Fontaine can't rewrite font stacks kept in custom
      // properties, so the stacks in src/styles/theme.scss name the fallbacks themselves. It
      // picks sans-serif fallbacks unless told otherwise: list them under `fallbacks` for a serif,
      // e.g. { 'EB Garamond Variable': ['Times New Roman', 'Georgia'] }.
      //
      // It generates a set of fallbacks per @font-face, and the set for a Fontsource font's
      // latin-ext subset is sized wrongly (about 140%) because that file lacks the basic Latin
      // letters it measures. Fontsource declares the latin subset last, and of identical faces the
      // last wins, so the correct set is the one used. Check this when adding a font: in the
      // browser, the same text in "<family>" and "<family> fallback" should be about as wide.
      FontaineTransform.vite({ fallbacks: {} }),
    ],
    ssr: {
      external: [
        'astro/container',
        'crypto',
        'fs',
        'path',
        'sharp',
        'esbuild',
      ].flatMap(id => [id, `node:${id}`]),
    },
    css: {
      preprocessorOptions: {
        scss: {
          functions: {
            ...generateRadixColorsSassFunctions
          }
        }
      }
    },
  },
});