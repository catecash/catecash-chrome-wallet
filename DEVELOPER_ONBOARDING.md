# Developer onboarding: catecash-chrome-wallet

## Start here

This repository contains the chrome browser extension. Start with [README](README.md) for the current behavior and operating instructions. Read any local `AGENTS.md`, `CONTRIBUTING.md`, `CODEX.md`, and security guidance before changing code. This workspace contains independent Git repositories; run Git commands inside this repository.

Install the Node version required by [README](README.md), then run `npm ci`. Load the build in a separate browser profile.

## Shared development workflow

Follow the [Catecash development workflow](https://github.com/catecash/.github/blob/main/docs/DEVELOPMENT_WORKFLOW.md) for project item selection, solution and step planning, parallel work, verification, pushes, and status updates. Apply the repository-specific checks and release instructions below.

## Local verification

`npm test` and `npm run build`

## Naming conventions

Use `camelCase` for JavaScript functions and variables, `PascalCase` for classes and React components, and `UPPER_SNAKE_CASE` for true constants. Match the directory's filename style. Use descriptive `*.test.mjs` names where that pattern exists. Keep network and wallet terms consistent with the current specification.

## Review and release

Use devnet or testnet for wallet flows. Verify backup and restore for changes to encryption or seed handling.
