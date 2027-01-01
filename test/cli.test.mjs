import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('../cli.mjs', import.meta.url));

function runCli(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI, ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', reject);
    child.on('close', (code) => resolve({ code, stdout, stderr }));
  });
}

test('CLI refuses to run without --offline', async () => {
  const result = await runCli(['examples/clinic.txt']);
  assert.equal(result.code, 1);
  assert.match(result.stderr, /--offline/);
});

test('CLI prints a labeled mock assessment for the clinic sample', async () => {
  const result = await runCli(['--offline', 'examples/clinic.txt']);
  assert.equal(result.code, 0);
  assert.match(result.stdout, /OFFLINE MOCK/);
  assert.match(result.stdout, /Fit score:/);
  assert.match(result.stdout, /Suggested commission model:/);
  assert.doesNotMatch(result.stdout, /\u2014/);
});
