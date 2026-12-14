import { headers } from 'next/headers';

// The site's own origin from the request, so discovery files list same-origin URLs on staging
// (tracklines.xyz) and production (tracklin.es) alike.
export async function siteOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'tracklin.es';
  return `${host.startsWith('localhost') ? 'http' : 'https'}://${host}`;
}
