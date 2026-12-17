/**
 * schema.org structured data, which search engines read to show richer results (the site's name,
 * a post's date and author, breadcrumbs). Pass the schemas to `Base.astro`'s `schemas` prop; it
 * renders them as JSON-LD and adds the `WebSite` schema on the home page.
 *
 * Every URL in a schema must be absolute, so each helper takes the site's URL (`Astro.site`).
 */
import type { BlogPosting, BreadcrumbList, Person, Thing, WebSite, WithContext } from 'schema-dts';

type SiteUrl = URL | string;

/** Makes a site-relative path absolute; full URLs pass through unchanged. */
export function absoluteUrl(pathOrUrl: string, site: SiteUrl): string {
  return new URL(pathOrUrl, site).href;
}

export function getWebSiteSchema({ name, description, site }: {
  name: string;
  description?: string | undefined;
  site: SiteUrl;
}): WithContext<WebSite> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    ...(description !== undefined && { description }),
    url: absoluteUrl('/', site),
  };
}

export function getBlogPostingSchema({ title, description, published, updated, image, url, author, site }: {
  title: string;
  description?: string | undefined;
  /** Leave out for drafts, which have no publication date yet. */
  published?: Date | undefined;
  updated?: Date | undefined;
  /** A path on the site or a full URL. */
  image?: string | undefined;
  /** The post's path on the site. */
  url: string;
  author?: Person | undefined;
  site: SiteUrl;
}): WithContext<BlogPosting> {
  const datePublished = published?.toISOString();
  const dateModified = updated?.toISOString() ?? datePublished;
  // Optional properties are left out rather than set to undefined, so the code also type checks
  // with `exactOptionalPropertyTypes` (as in astro/tsconfigs/strictest).
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    ...(description !== undefined && { description }),
    ...(image && { image: absoluteUrl(image, site) }),
    ...(datePublished !== undefined && { datePublished }),
    ...(dateModified !== undefined && { dateModified }),
    ...(author !== undefined && { author }),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': absoluteUrl(url, site),
    },
  };
}

/** Breadcrumbs from the home page down to the current page, in order. */
export function getBreadcrumbSchema(items: { name: string; path: string }[], site: SiteUrl): WithContext<BreadcrumbList> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path, site),
    })),
  };
}

/**
 * Serializes schemas for a `<script type="application/ld+json">`. Escapes `<`, so text such as
 * `</script>` in a title can't end the tag early.
 */
export function toJsonLd(schemas: WithContext<Thing>[]): string {
  const value = schemas.length === 1 ? schemas[0] : schemas;
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
