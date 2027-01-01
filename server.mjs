// Serves the Partner Finder page and a stateless Streamable HTTP MCP server
// at /api/mcp. The visitor's model, reached through AI Connect, calls the
// partner tools from the page. Pattern follows the official web-components example.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { PARTNER_TOOLS, callPartnerTool } from './partners.mjs';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT) || 7108;
const SITE_KEY = (process.env.TENSORPASS_SITE_KEY ?? '').trim();

const STATIC_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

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

async function handleMcp(request, response) {
  if (request.method === 'GET' || request.method === 'DELETE') {
    response.writeHead(405, { Allow: 'POST' }).end();
    return;
  }
  if (request.method !== 'POST') {
    response.writeHead(405, { Allow: 'POST' }).end();
    return;
  }
  const server = partnerServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  response.on('close', () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport);
  await transport.handleRequest(request, response);
}

function siteKeyAttr() {
  if (!SITE_KEY) {
    return '';
  }
  return ` data-site-key="${SITE_KEY.replace(/"/g, '')}"`;
}

async function handleStatic(pathname, response) {
  const relative = pathname === '/' ? '/index.html' : pathname;
  if (relative.includes('..')) {
    response.writeHead(400).end();
    return;
  }
  const filePath = join(ROOT, relative);
  if (!filePath.startsWith(ROOT)) {
    response.writeHead(400).end();
    return;
  }
  try {
    let body = await readFile(filePath);
    if (relative === '/index.html') {
      const html = body.toString('utf8').replace('DATA_SITE_KEY', siteKeyAttr().trim());
      body = Buffer.from(html);
    }
    const type = STATIC_TYPES[extname(filePath)] ?? 'application/octet-stream';
    response.writeHead(200, { 'content-type': type }).end(body);
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      response.writeHead(404).end('Not found');
      return;
    }
    throw error;
  }
}

export function createPartnerServer() {
  return createServer((request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    const handled = pathname === '/api/mcp' ? handleMcp(request, response) : handleStatic(pathname, response);
    handled.catch((error) => {
      console.error(error);
      if (!response.headersSent) {
        response.writeHead(500).end();
      }
    });
  });
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  createPartnerServer().listen(PORT, () => {
    console.log(`Partner Finder on http://localhost:${PORT}`);
    if (!SITE_KEY) {
      console.log('No TENSORPASS_SITE_KEY set. OpenRouter sign in and AI Wallet still work. Free answers need a site key.');
    }
  });
}
