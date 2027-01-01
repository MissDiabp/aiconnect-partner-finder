// Local preview server for the static page in public/ and the MCP handler at /api/mcp.
// The hosted app serves public/ as static files and runs api/mcp.mjs as a function.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleMcpRequest } from './mcp-handler.mjs';

const ROOT = fileURLToPath(new URL('./public', import.meta.url));
const PORT = Number(process.env.PORT) || 7108;

const STATIC_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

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
    const body = await readFile(filePath);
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

async function nodeRequestToWeb(request) {
  const host = request.headers.host || '127.0.0.1';
  const url = new URL(request.url ?? '/', `http://${host}`);
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (typeof value === 'string') {
      headers.set(name, value);
    } else if (Array.isArray(value)) {
      headers.set(name, value.join(', '));
    }
  }
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  return new Request(url, {
    method: request.method,
    headers,
    body: request.method === 'GET' || request.method === 'HEAD' ? undefined : body,
  });
}

async function writeWebResponse(webResponse, response) {
  const headers = {};
  webResponse.headers.forEach((value, name) => {
    headers[name] = value;
  });
  response.writeHead(webResponse.status, headers);
  if (!webResponse.body) {
    response.end();
    return;
  }
  const reader = webResponse.body.getReader();
  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    response.write(Buffer.from(value));
  }
  response.end();
}

export function createPartnerServer() {
  return createServer((request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    const handled = pathname === '/api/mcp'
      ? nodeRequestToWeb(request).then((webRequest) => handleMcpRequest(webRequest)).then((webResponse) => writeWebResponse(webResponse, response))
      : handleStatic(pathname, response);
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
  createPartnerServer().listen(PORT, '0.0.0.0', () => {
    console.log(`Partner Finder on http://localhost:${PORT}`);
  });
}
