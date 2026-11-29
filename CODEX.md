# Codex quick start: Chrome browser wallet

## Start with Codex

Open this repository as the Codex workspace and ask Codex to read `AGENTS.md` (if present), `README.md`, and this guide. Tell it your operating system, target network, and whether you want a local preview or a hosted instance. Let it inspect the current branch, available tools, and configuration before it changes anything. Ask it to report the commands it ran and the observed result.

## Credentials

Give Codex **paths and variable names**, never secret values in a prompt. Put API keys, RPC cookies, OAuth credentials, wallet material, and SSH keys in ignored local files or restricted host secret storage. If a service needs a secret, mount a read-only file from outside the Docker build context. Keep server-side secrets out of Git, image layers, build arguments, and container environment variables. Client API keys embedded in browser or mobile builds can be extracted by users; use only keys intended for public clients. Public payout and receiving addresses are configuration, not private keys. Have Codex check tracked and staged files for secrets before any commit or push.

## Install and verify

Node.js 22+; `npm ci`, `npm run build`, `npm test`. Load `dist/` at `chrome://extensions` with Developer mode enabled. To rebuild the engine use Rust 1.99, `wasm32-unknown-unknown`, a WASM-capable clang, and `npm run build:engine`.

## Configuration for this repository

No API key is needed to build. The gateway takes an RPC cookie file path. Keep browser wallet passwords, encrypted backups, WIFs, and Ironwood seeds private.

## Launch and monitor

For local devnet, run `CATE_GATEWAY_NETWORK=devnet CATE_RPC_URL=http://127.0.0.1:34342/ CATE_RPC_COOKIE_FILE=/path/to/.cookie npm run gateway`. Hosted gateway deployment is documented in `deploy/`; inspect those files and verify chain/genesis and status before any promotion.

## Prompt to give Codex

> Build and test the Chrome extension, run the local devnet gateway against my synced node using my cookie file path, check chain identity, and tell me how to load `dist/`.

Ask Codex to state the target repository, branch, network, and proposed changes before any push or hosted deployment. For production, have it follow the repository’s release runbook and verify the running instance after the change.
