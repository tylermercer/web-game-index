# Design

How the site looks, and why. Coding agents read this before changing the design (see AGENTS.md), so keep it current. The tokens it names are in `src/styles/theme.scss`.

One page, easy to scan: a title, a short introduction, a search field, and a card for each game. It's playful but plain: black outlines, with cheese yellow as the only accent.

## Color

- **Accent:** cheese yellow, `$themeColor`. It generates the 12-step `--primary-*` scale (Radix's algorithm), in light and dark. `--primary-9` is the accent itself: the title's underline, card shadows, the search field's focus line, and selected text. Yellow text is hard to read on white, so don't use it for text.
- **Ink:** `--ink`, black in light and white in dark, for headings, links and outlines.
- **Neutrals:** the blue-gray `--gray-*` scale. The page and cards are `--gray-1`, text `--gray-12`, secondary text `--gray-11` (`u-muted`).
- **Themes:** light and dark follow the system, and the toggle in the top corner overrides it (`data-theme` on `<html>`), so style for both through the tokens, not with `prefers-color-scheme`.

## Type

- **Font:** Quicksand, for headings and body.
- **Sizes:** the fluid Utopia scale (`--step--2` to `--step-5`).
- **Links** are underlined, in `--ink`, with a yellow underline on hover.

## Components

- **Boxes:** the search field and game cards have a 2px `--ink` outline (`--box-border`) and 5px corners (`--box-radius`).
- **Game cards:** a hard 4px yellow shadow, with no blur. The name is a bold link, with the game it's based on in small text, then a description.
- **Search field:** centered above the cards, with a yellow line that grows beneath it on focus.
- **Icon:** the Twemoji cheese wedge (`public/favicon.svg`), on white where an icon can't be transparent.
- **Open Graph image** (`public/og-image.png`, 1200×630): the cheese, the site's name in bold black Quicksand, and one sentence of description, left-aligned under a yellow rule, in the light theme. It's a committed image, not generated.
