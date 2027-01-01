# Partner Finder

A small demo that qualifies B2B partners with [TensorPass AI Connect](https://github.com/tensorpass/aiconnect). Paste a short company description, such as a clinic or a real estate developer. The assistant returns a fit score, a value proposition, a suggested commission model, and a first outreach draft.

Built by Diana Boronina as part of the TensorPass application.

## What it is

Partner Finder is a partnerships desk assistant. It is aimed at the work of qualifying inbound companies: clinics, developers, and software platforms. The live path is a web page. The visitor's own ChatGPT, Claude, Gemini, OpenRouter, or TensorPass account answers through AI Connect. The site serves its partner playbooks as MCP tools. The site holds no provider API key and pays nothing per answer.

A labeled offline CLI is included so the project still runs with no wallet, no site key, and no paid account.

## Why AI Connect

A partnerships tool that called a model with the site's own key would bill the site for every visitor question, share one rate limit, and store a secret on the server. AI Connect is built for the other model: the answer runs on the visitor's plan, credits, or key, through AI Wallet or a sign in on the page. The site keeps its own data and exposes it as MCP tools, which the visitor's model calls from the page.

That matches a partnerships workflow. The playbooks, commission models, and sample leads stay on the site. The model only sees what the tools return.

This demo uses the documented AI Connect pieces, not a made up client API:

- `@tensorpass/aiconnect-elements`: the `<aiconnect-chat>` Web Component, loaded from jsDelivr
- `mcp="/api/mcp"`: the chat reads tools from this site's MCP server
- A stateless Streamable HTTP MCP server, the same pattern as the official [web components example](https://github.com/tensorpass/aiconnect/tree/main/examples/web-components)

Live answers cannot run from a plain Node CLI. AI Connect talks to the wallet or to a web account in the browser. The CLI is therefore the offline mock path, and it says so in every printout.

## Run the live page

You need Node.js 18 or later.

```bash
npm install
npm start
```

Open [http://localhost:7108](http://localhost:7108). The hosted site serves the same page and `/api/mcp`.

Then connect an AI account in one of these ways:

1. Install [AI Wallet](https://tensorpass.app/wallet) and approve this site in the chat.
2. Sign in with OpenRouter from the chat. OpenRouter is offered on every AI Connect page.
3. Optional: add a public TensorPass site key on the chat script as `data-site-key="tpk_..."`, so free answers and TensorPass sign in can turn on when they are available. The key is public. It belongs in the page, and it grants no provider access by itself. See [the site key](https://github.com/tensorpass/aiconnect#the-site-key).

Copy one of the sample descriptions on the page, or paste your own, and ask the chat to qualify the company.

## Run the offline mock

```bash
npm run qualify -- --offline examples/clinic.txt
npm run qualify -- --offline examples/developer.txt
npm run qualify -- --offline examples/platform.txt
```

Each run prints `OFFLINE MOCK: not an AI Connect answer. No model was called.` Sample mock outputs are in [`examples/outputs/`](examples/outputs/).

## Example output

Offline mock for the clinic sample (abridged):

```text
OFFLINE MOCK: not an AI Connect answer. No model was called.

Vertical: Clinic and care provider (clinic, high confidence)
Fit score: 83 / 100 (strong)

Value proposition:
A clinic partner agreement that sends qualified patients or employer groups, with shared intake and a clear handoff, so both sides grow visits without buying ads on a single API key.

Suggested commission model:
Referral fee per completed first visit
```

A live AI Connect answer uses the same headings, after the model calls `get_playbook` and any other tool it needs.

## Tests

```bash
npm test
npm run smoke
```

`npm test` checks the playbooks, the offline qualifier, the CLI, and a smoke start of the page plus MCP `tools/list`. `npm run smoke` runs the three sample files through the offline CLI.

## Project layout

| Path | Role |
| --- | --- |
| `public/index.html` | The page and the `<aiconnect-chat>` element |
| `public/styles.css` | Page styles |
| `api/mcp.mjs` | Hosted MCP endpoint at `/api/mcp` |
| `preview.mjs` | Local preview server for the page and `/api/mcp` |
| `mcp-handler.mjs` | Shared MCP request handler |
| `partners.mjs` | Playbooks, sample leads, and tool handlers |
| `offline.mjs` | Labeled mock qualifier used by the CLI |
| `cli.mjs` | Offline CLI |
| `examples/` | Sample company descriptions and mock outputs |

## License

MIT. See [LICENSE](LICENSE).

AI Connect itself is Apache-2.0. The names TensorPass, AI Connect, and AI Wallet are trademarks of TensorPass.
