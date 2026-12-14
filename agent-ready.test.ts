import { expect, mock, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// discovery files list same-origin URLs: staging (tracklines.xyz) as well as production
mock.module('next/headers', () => ({
  headers: async () => new Headers({ host: 'internal:3000', 'x-forwarded-host': 'tracklines.xyz' }),
  cookies: async () => ({ get: () => undefined }),
}));
const { default: nextConfig, AGENT_LINKS } = await import('./next.config');
const { config } = await import('./proxy');
const { default: robots, AI_BOTS } = await import('./app/robots');
const { default: sitemap } = await import('./app/sitemap');
const { GET: llms } = await import('./app/llms.txt/route');
const { GET: aiCatalog } = await import('./app/.well-known/ai-catalog.json/route');

// What isitagentready.com scores: robots.txt with AI bot rules and Content Signals, a sitemap,
// Link headers on the homepage, an API catalog and an MCP server card.
const wellKnown = (f: string) => JSON.parse(readFileSync(`public/.well-known/${f}`, 'utf8'));

test('robots.txt keeps signed-in pages out, names AI bots, signals content use and points at the sitemap', async () => {
  const r = await robots();
  const rules = r.rules as { userAgent: string | string[]; disallow: string[]; other: Record<string, string> }[];
  expect(rules.map((x) => x.userAgent)).toEqual(['*', AI_BOTS]);
  for (const x of rules) {
    expect(x.disallow).toEqual(expect.arrayContaining(['/dashboard', '/tickets', '/api/', '/staff']));
    expect(x.disallow).not.toContain('/r/'); // shared roadmaps and request forms are public, linked from the homepage
    expect(x.disallow).not.toContain('/request/');
    expect(x.other['Content-Signal']).toMatch(/search=yes.*ai-input=yes.*ai-train=/);
  }
  expect(AI_BOTS).toEqual(expect.arrayContaining(['ClaudeBot', 'GPTBot', 'OAI-SearchBot', 'Claude-SearchBot']));
  expect(r.sitemap).toBe('https://tracklines.xyz/sitemap.xml');
});

test('the sitemap lists only public pages on the site\'s own origin, each once', async () => {
  const urls = (await sitemap()).map((u) => u.url);
  expect(urls).toContain('https://tracklines.xyz');
  expect(urls).toContain('https://tracklines.xyz/docs/mcp');
  for (const u of urls) expect(u.startsWith('https://tracklines.xyz')).toBe(true);
  expect(new Set(urls).size).toBe(urls.length);
  for (const u of urls) expect(u).not.toMatch(/dashboard|tickets|boards|settings/);
});

test('the homepage carries agent Link headers; the API catalog is served as a linkset', async () => {
  const rules = await nextConfig.headers!();
  expect(rules.find((r) => r.source === '/')?.headers).toEqual([{ key: 'Link', value: AGENT_LINKS }]);
  expect(AGENT_LINKS).toContain('rel="api-catalog"');
  expect(AGENT_LINKS).toContain('</.well-known/ai-catalog.json>; rel="ai-catalog"');
  expect(AGENT_LINKS).toContain('</openapi.json>; rel="service-desc"');
  expect(rules.find((r) => r.source === '/.well-known/api-catalog')?.headers)
    .toEqual([{ key: 'Content-Type', value: 'application/linkset+json' }]);
  const [api, mcp] = wellKnown('api-catalog').linkset;
  expect(api['service-desc'][0].href).toBe('https://api.tracklin.es/api/openapi.json');
  expect(mcp.anchor).toBe('https://api.tracklin.es/mcp');
});

test('the MCP server card names the server and its endpoint', () => {
  const card = wellKnown('mcp/server-card.json');
  expect(card.serverInfo).toMatchObject({ name: 'tracklines', version: expect.any(String) });
  expect(card.transport.endpoint).toBe('https://api.tracklin.es/mcp');
  expect(card.capabilities.tools).toBeDefined();
  expect(card.auth).toMatchObject({ type: 'bearer', required: true });
});

test('the discovery files skip the Clerk middleware', () => {
  const pages = new RegExp(`^${config.matcher[0]}$`);
  expect(pages.test('/.well-known/api-catalog')).toBe(false);
  expect(pages.test('/.well-known/mcp/server-card.json')).toBe(false);
});

test('/openapi.json and /.well-known/openapi serve the API description through the /api proxy', async () => {
  const rewrites = await nextConfig.rewrites!();
  expect(rewrites).toEqual([
    { source: '/openapi.json', destination: '/api/openapi.json' },
    { source: '/.well-known/openapi', destination: '/api/openapi.json' },
  ] as never);
});

test('the AI catalog lists the MCP card, OpenAPI document and skills on the same origin', async () => {
  const res = await aiCatalog();
  const body = await res.json();
  expect(body.specVersion).toBe('1.0');
  expect(body.entries.map((e: { url: string }) => e.url)).toEqual([
    'https://tracklines.xyz/.well-known/mcp/server-card.json',
    'https://tracklines.xyz/openapi.json',
    'https://tracklines.xyz/.well-known/agent-skills/index.json',
  ]);
});

test('the agent skills index matches its SKILL.md digest', () => {
  const index = wellKnown('agent-skills/index.json');
  expect(index.skills).toHaveLength(1);
  const [skill] = index.skills;
  const md = readFileSync(`public${skill.url}`);
  expect(skill.digest).toBe(`sha256:${createHash('sha256').update(md).digest('hex')}`);
  expect(md.toString()).toMatch(/^---\nname: tracklines\n/);
});

test('llms.txt is plain text on the site origin and names the MCP server, OpenAPI document and CLI install', async () => {
  const res = await llms();
  expect(res.headers.get('content-type')).toBe('text/plain; charset=utf-8');
  const text = await res.text();
  expect(text.startsWith('# TrackLin.es\n')).toBe(true);
  expect(text).toContain('https://tracklines.xyz/openapi.json');
  expect(text).toContain('https://api.tracklin.es/mcp');
  expect(text).toContain('go install github.com/tracklines/tui/cmd/tracklines@latest');
});
