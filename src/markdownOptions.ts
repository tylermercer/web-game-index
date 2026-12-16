/**
 * Sätteri's Markdown options, shared by `astro.config.ts` and the tests, so the tests render
 * Markdown exactly as the site does. Add plugins here (`mdastPlugins`, `hastPlugins`).
 */
export const markdownOptions = {
  features: {
    // Tables, strikethrough, task lists, autolinks and footnotes.
    gfm: true,
    // Curly quotes, … for ..., – for -- and — for ---.
    smartPunctuation: true,
  },
};
