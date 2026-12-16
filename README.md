# Web Game Index

A list of web-based games to play with friends: free, with no account or download needed, and good over a video call.

Built with [Astro](https://astro.build) and Vue, from the [Astroflare](https://github.com/tylermercer/astro-cloudflare-starter) template, for Cloudflare Workers.

## Adding a game

Add it to `src/content/games.json`.

## Development

```bash
git submodule update --init
pnpm install
pnpm dev
```

Run `pnpm check`, `pnpm test` and `pnpm build` before finishing a change. Pull requests get a preview deploy, and pushes to `main` deploy to production (`.github/workflows/`), using the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets. AGENTS.md describes the rest of the setup.

## Credits

The icon is from [Twemoji](https://github.com/jdecked/twemoji), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
