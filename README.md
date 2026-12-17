# Web Game Index

A list of web-based games to play with friends: free, with no account or download needed, and good over a video call.

Built with [Astro](https://astro.build) and Vue, from the [Astroflare](https://github.com/tylermercer/astro-cloudflare-starter) template and hosted on Netlify at [webgames.mercer.dev](https://webgames.mercer.dev).

## Adding a game

Add it to `src/content/games.json`.

## Development

```bash
git submodule update --init
pnpm install
pnpm dev
```

Run `pnpm check`, `pnpm test` and `pnpm build` before finishing a change. GitHub Actions (`.github/workflows/`) runs the same checks, then deploys to Netlify: pushes to `main` go to production, and each pull request gets a preview. It needs the `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID` repository secrets. AGENTS.md describes the rest of the setup.

## Credits

The icon is from [Twemoji](https://github.com/jdecked/twemoji), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
