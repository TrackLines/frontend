import { siteOrigin } from '@/lib/server/origin';
import { TUI_REPO } from '@/app/docs/tui/page';

// llms.txt (llmstxt.org): what TrackLin.es is and where agents should go.
export async function GET() {
  const o = await siteOrigin();
  const body = `# TrackLin.es

> Project boards, backlog and roadmaps for teams and their AI agents. Agents work tickets through the MCP server or the HTTP API with an agent API key.

## Agents

- [MCP server](https://api.tracklin.es/mcp): Streamable HTTP, Bearer API key; [setup](${o}/docs/mcp)
- [MCP server card](${o}/.well-known/mcp/server-card.json)
- [Agent skill](${o}/.well-known/agent-skills/tracklines/SKILL.md): how to work a ticket
- [AI catalog](${o}/.well-known/ai-catalog.json)

## API

- [OpenAPI document](${o}/openapi.json)
- [API docs](${o}/docs/api)

## Tools

- [CLI](${o}/docs/tui): the tracklines terminal app. Install: \`go install github.com/tracklines/tui/cmd/tracklines@latest\`, or download a release from ${TUI_REPO}/releases, then run \`tracklines\`

## Docs

- [Guides](${o}/docs)
- [Webhooks](${o}/docs/webhooks)
- [Contact](${o}/contact)
- [Privacy](${o}/privacy)
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
