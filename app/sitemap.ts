import type { MetadataRoute } from 'next';

// The public pages: marketing, docs and legal. Everything else needs a sign-in.
export const PUBLIC_PAGES = [
  '', '/contact', '/privacy', '/terms',
  '/docs', '/docs/api', '/docs/mcp', '/docs/tui', '/docs/trmnl', '/docs/webhooks', '/docs/flags', '/docs/epics',
  '/docs/standup', '/docs/refinement', '/docs/sprint-reports', '/docs/google-chat', '/docs/google-chat-org', '/docs/google-calendar',
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map((path) => ({ url: `https://tracklin.es${path}` }));
}
