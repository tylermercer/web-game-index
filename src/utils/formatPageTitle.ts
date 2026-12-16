/**
 * The `<title>` for a page: "Page title | Site name", or just the site name for pages without a
 * title of their own (such as the home page) or whose title is the site name.
 */
export default function formatPageTitle(pageTitle: string | undefined, siteName: string): string {
  const title = pageTitle?.trim();
  if (!title || title === siteName) return siteName;
  return `${title} | ${siteName}`;
}
