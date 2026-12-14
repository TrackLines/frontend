import type { NextConfig } from 'next';
import { SECURITY_HEADERS } from './lib/server/security-headers';

export const AGENT_LINKS = [
  '</.well-known/api-catalog>; rel="api-catalog"',
  '</.well-known/ai-catalog.json>; rel="ai-catalog"',
  '</openapi.json>; rel="service-desc"; type="application/json"',
  '</docs/api>; rel="service-doc"',
  '</.well-known/mcp/server-card.json>; rel="describedby"; type="application/json"',
].join(', ');

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false, // don't advertise the framework in X-Powered-By (pen-2)
  // the 1Password SDK loads a .wasm file at runtime: keep it a real package in the standalone build (TL-525)
  // bugfixes: instrumentation.ts sets its credentials, and bundled each route would get its own copy without them,
  // so reports from routes (the browser's errors, /api/client-errors) were only ever logged locally
  serverExternalPackages: ['@1password/sdk', '@1password/sdk-core', 'bugfixes'],
  // app/global-not-found.tsx: unmatched URLs skip the root layout (and its Clerk calls) (TL-298);
  // Lingui's macros (t`…`, <Trans>) compile to message lookups at build time (TL-550)
  experimental: { globalNotFound: true, swcPlugins: [['@lingui/swc-plugin', {}]] },
  // the OpenAPI document where agents look for it; /api/… is proxied to the backend
  rewrites: async () => ['/openapi.json', '/.well-known/openapi'].map((source) => ({ source, destination: '/api/openapi.json' })),
  headers: async () => [
    { source: '/:path*', headers: SECURITY_HEADERS },
    // the Google Chat avatar: public/ files default to max-age=0, so Google's image proxy fetches it for every view
    { source: '/tracklines-github.png', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
    // app links (TL-364): Apple's file has no extension, so say it's JSON; Android's is .json already
    { source: '/.well-known/apple-app-site-association', headers: [{ key: 'Content-Type', value: 'application/json' }] },
    // agent discovery (RFC 8288 / RFC 9727): the homepage points agents at the API catalog, spec and docs
    { source: '/.well-known/api-catalog', headers: [{ key: 'Content-Type', value: 'application/linkset+json' }] },
    { source: '/', headers: [{ key: 'Link', value: AGENT_LINKS }] },
  ],
};
export default nextConfig;
