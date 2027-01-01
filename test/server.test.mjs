import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPartnerServer } from '../preview.mjs';

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve(address.port);
    });
  });
}

test('server serves the page and answers MCP tools/list', async () => {
  const server = createPartnerServer();
  const port = await listen(server);
  try {
    const page = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(page.status, 200);
    const html = await page.text();
    assert.match(html, /aiconnect-chat/);
    assert.match(html, /mcp="\/api\/mcp"/);
    assert.match(html, /@tensorpass\/aiconnect-elements/);
    assert.doesNotMatch(html, /DATA_SITE_KEY/);
    assert.doesNotMatch(html, /data-site-key/);

    const listed = await fetch(`http://127.0.0.1:${port}/api/mcp`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/list',
        params: {},
      }),
    });
    assert.equal(listed.status, 200);
    const payload = await listed.text();
    assert.match(payload, /get_playbook/);
    assert.match(payload, /search_sample_leads/);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
