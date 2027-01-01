#!/usr/bin/env node
// Partner Finder CLI. Live model calls run in the browser through AI Connect.
// This command runs the labeled offline mock so the demo works with no keys.

import { readFile } from 'node:fs/promises';
import { stdin } from 'node:process';
import { formatAssessment, qualifyOffline } from './offline.mjs';

const HELP = `Partner Finder CLI

AI Connect answers in the browser, on the visitor's own AI account.
This CLI is the offline mock path: it scores a company from the same
playbooks the MCP server serves, and labels the result as a mock.

Usage:
  node cli.mjs --offline examples/clinic.txt
  node cli.mjs --offline --json examples/developer.txt
  cat examples/platform.txt | node cli.mjs --offline

Options:
  --offline     Required. Run the labeled mock qualifier. No model is called.
  --json        Print the assessment as JSON.
  --help        Show this help.
`;

function parseArgs(argv) {
  const flags = new Set();
  const files = [];
  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') {
      flags.add('help');
    } else if (arg === '--offline') {
      flags.add('offline');
    } else if (arg === '--json') {
      flags.add('json');
    } else if (arg.startsWith('-')) {
      return { error: `Unknown option ${arg}` };
    } else {
      files.push(arg);
    }
  }
  return { flags, files };
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  const parsed = parseArgs(process.argv.slice(2));
  if (parsed.error) {
    console.error(parsed.error);
    console.error(HELP);
    process.exitCode = 1;
    return;
  }
  if (parsed.flags.has('help')) {
    process.stdout.write(HELP);
    return;
  }
  if (!parsed.flags.has('offline')) {
    console.error('Live answers run in the browser with AI Connect. Pass --offline for the labeled mock CLI.');
    console.error('Start the site with: npm start');
    process.exitCode = 1;
    return;
  }

  let description = '';
  if (parsed.files[0]) {
    description = await readFile(parsed.files[0], 'utf8');
  } else if (!stdin.isTTY) {
    description = await readStdin();
  }

  const result = qualifyOffline(description);
  if (result.error) {
    console.error(result.error);
    process.exitCode = 1;
    return;
  }

  if (parsed.flags.has('json')) {
    process.stdout.write(`${JSON.stringify(result.assessment, null, 2)}\n`);
    return;
  }
  process.stdout.write(formatAssessment(result.assessment));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
