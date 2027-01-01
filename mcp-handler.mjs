// Stateless Streamable HTTP MCP handler for the partner tools.
// Used by the hosted /api/mcp function and by the local preview server.

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { PARTNER_TOOLS, callPartnerTool } from './partners.mjs';

function partnerServer() {
  const server = new Server({ name: 'partner-finder', version: '0.1.0' }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: PARTNER_TOOLS }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    const result = callPartnerTool(params.name, params.arguments ?? {});
    if (result.error) {
      return { isError: true, content: [{ type: 'text', text: result.error }] };
    }
    return { content: [{ type: 'text', text: JSON.stringify(result) }] };
  });
  return server;
}

export async function handleMcpRequest(request) {
  if (request.method === 'GET' || request.method === 'DELETE') {
    return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  }
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  }

  const server = partnerServer();
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  await server.connect(transport);
  const response = await transport.handleRequest(request);
  if (!response.body) {
    await transport.close();
    await server.close();
    return response;
  }

  // Keep the server open until the SSE body is fully read. Closing early
  // drops the tool list and every later answer.
  const { readable, writable } = new TransformStream();
  void response.body.pipeTo(writable).finally(() => {
    void transport.close();
    void server.close();
  });
  return new Response(readable, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}
