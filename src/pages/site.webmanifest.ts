import type { APIRoute } from 'astro';
import webManifest from '@utils/webManifest';
import { SITE_DESCRIPTION, SITE_NAME, THEME_COLOR } from '../site';

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      webManifest({
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        themeColor: THEME_COLOR,
        // The light theme's page background (--gray-1), so the splash screen matches the page.
        backgroundColor: '#fcfcfd',
      }),
    ),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
