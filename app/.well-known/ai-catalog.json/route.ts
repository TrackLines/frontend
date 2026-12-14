import { siteOrigin } from '@/lib/server/origin';

// AI catalog: one place listing the MCP server card, the OpenAPI document and the agent skills, all same-origin.
export async function GET() {
  const o = await siteOrigin();
  return Response.json({
    specVersion: '1.0',
    entries: [
      { identifier: 'urn:air:tracklines:mcp', type: 'application/mcp-server-card+json', url: `${o}/.well-known/mcp/server-card.json` },
      { identifier: 'urn:air:tracklines:openapi', type: 'application/openapi+json', url: `${o}/openapi.json` },
      { identifier: 'urn:air:tracklines:skills', type: 'application/json', url: `${o}/.well-known/agent-skills/index.json` },
    ],
  });
}
