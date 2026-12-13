import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import nextConfig, { AGENT_LINKS } from './next.config';
import { config } from './proxy';
import robots, { AI_BOTS } from './app/robots';
import sitemap from './app/sitemap';

// What isitagentready.com scores: robots.txt with AI bot rules and Content Signals, a sitemap,
// Link headers on the homepage, an API catalog and an MCP server card.
const wellKnown = (f: string) => JSON.parse(readFileSync(`public/.well-known/${f}`, 'utf8'));

test('robots.txt keeps signed-in pages out, names AI bots, signals content use and points at the sitemap', () => {
  const r = robots();
  const rules = r.rules as { userAgent: string | string[]; disallow: string[]; other: Record<string, string> }[];
  expect(rules.map((x) => x.userAgent)).toEqual(['*', AI_BOTS]);
  for (const x of rules) {
    expect(x.disallow).toEqual(expect.arrayContaining(['/dashboard', '/tickets', '/api/', '/staff']));
    expect(x.other['Content-Signal']).toMatch(/search=yes.*ai-input=yes.*ai-train=/);
  }
  expect(AI_BOTS).toEqual(expect.arrayContaining(['ClaudeBot', 'GPTBot', 'OAI-SearchBot', 'Claude-SearchBot']));
  expect(r.sitemap).toBe('https://tracklin.es/sitemap.xml');
});

test('the sitemap lists only public pages, each once', () => {
  const urls = sitemap().map((u) => u.url);
  expect(urls).toContain('https://tracklin.es');
  expect(urls).toContain('https://tracklin.es/docs/mcp');
  expect(new Set(urls).size).toBe(urls.length);
  for (const u of urls) expect(u).not.toMatch(/dashboard|tickets|boards|settings/);
});

test('the homepage carries agent Link headers; the API catalog is served as a linkset', async () => {
  const rules = await nextConfig.headers!();
  expect(rules.find((r) => r.source === '/')?.headers).toEqual([{ key: 'Link', value: AGENT_LINKS }]);
  expect(AGENT_LINKS).toContain('rel="api-catalog"');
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
});

test('the discovery files skip the Clerk middleware', () => {
  const pages = new RegExp(`^${config.matcher[0]}$`);
  expect(pages.test('/.well-known/api-catalog')).toBe(false);
  expect(pages.test('/.well-known/mcp/server-card.json')).toBe(false);
});
