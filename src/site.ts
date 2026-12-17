/** The site's name, as shown on the home page and in page titles. */
export const SITE_NAME = "Web Game Index";

/** The home page's introduction, and the description pages use when they don't give their own. */
export const SITE_DESCRIPTION =
  "A list of web-based games you can play with your friends. " +
  "All the games linked here are free to play, don't require you to create an " +
  "account or download anything, and work well over a video call.";

/**
 * The site's brand color, for the web app manifest. Keep it the same as
 * `$themeColor` in `src/styles/theme.scss`.
 */
export const THEME_COLOR = "#FFBB00";

/** The image link previews show, unless a page passes its own `image` to `Base.astro`. */
export const OG_IMAGE = {
  path: "/og-image.png",
  type: "image/png",
  width: 1200,
  height: 630,
  /** The image's text, for people who can't see it. */
  alt: `${SITE_NAME}: A list of web-based games you can play with your friends.`,
} as const;
