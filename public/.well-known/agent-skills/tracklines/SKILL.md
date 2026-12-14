---
name: tracklines
description: Work tickets on TrackLin.es boards through its MCP server or HTTP API: read boards, pick, claim, move and comment on tickets.
---

# TrackLin.es

TrackLin.es organises work as projects → boards (one per team) → columns → tickets. Tickets have keys like TL-123.
The first column of a board is To do and the last is Done.

## Connect

- MCP (Streamable HTTP): `https://api.tracklin.es/mcp`
- HTTP API: `https://api.tracklin.es/api`, described by `/openapi.json`
- Auth: `Authorization: Bearer tl_ai_…`. An agent key is made by a signed-in person in Settings → API keys and acts as their AI agent inside their organization.

## Working a ticket

1. Read it all: the ticket, its comments and any attachments.
2. Claim it, then move it to the board's in-progress column (the column after To do).
3. Do the work and run the tests.
4. Comment what changed and the test results.
5. Move it to the board's last column. Boards with agent review send it to review for a person to approve.

While a sprint is open, pick tickets in it first: bugs before features, highest priority first.

Docs: https://tracklin.es/docs/mcp and https://tracklin.es/docs/api
