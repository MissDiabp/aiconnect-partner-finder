// Hosted MCP endpoint. The page calls /api/mcp on the same origin.
// This function imports the partner tools; it does not read page files from disk.

import { handleMcpRequest } from '../mcp-handler.mjs';

export default {
  fetch: handleMcpRequest,
};

export async function POST(request) {
  return handleMcpRequest(request);
}

export async function GET(request) {
  return handleMcpRequest(request);
}
