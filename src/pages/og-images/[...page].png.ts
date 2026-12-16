// The Open Graph image for each page in `ogImagePages()`, rendered at build time. See
// _og-utils/renderer.ts, and OgImage.astro for the design. In `astro dev`, open
// /og-images/home.png to see one.
import type { APIRoute, GetStaticPaths } from 'astro';
import { ogImageParam } from '@utils/ogImagePath';
import { ogImagePages, type OgImagePage } from './_og-utils/pages';
import { renderOgImage } from './_og-utils/renderer';

export const getStaticPaths = (async () =>
  (await ogImagePages()).map((page) => ({
    params: { page: ogImageParam(page.pathname) },
    props: { page },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { page } = props as { page: OgImagePage };
  return renderOgImage(page);
};
