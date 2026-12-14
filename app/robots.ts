import type { MetadataRoute } from 'next';
import { PROTECTED_PATHS } from '@/proxy';

// Agent readiness (isitagentready.com): crawl rules, AI bots named explicitly, Content Signals.
// Signed-in app pages and the API stay out; agents use the API and MCP server with a key instead.
const PRIVATE = [...PROTECTED_PATHS, '/staff', '/api/', '/r/', '/request/'];

export const AI_BOTS = [
  'OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot', // AI search
  'GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider', 'Amazonbot', // AI training
  'ChatGPT-User', 'Claude-User', 'Perplexity-User', // fetches a person asked for
];

const rule = (userAgent: string | string[]) => ({
  userAgent,
  allow: '/',
  disallow: PRIVATE,
  other: { 'Content-Signal': 'search=yes, ai-input=yes, ai-train=yes' },
});

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [rule('*'), rule(AI_BOTS)],
    sitemap: 'https://tracklin.es/sitemap.xml',
  };
}
