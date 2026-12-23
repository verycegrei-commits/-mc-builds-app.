# Craftix Telegram bot

This directory contains the Telegram webhook backend. It is separate from the static Minecraft Builds Mini App and does not change the GitHub Pages deployment.

## User commands

- `/start`, `/app`, and `/help` open and explain the Mini App.
- `/dev <task>` submits an engineering task to the Gemini workflow. This command is accepted only from the configured owner Telegram ID in a private chat.

Gemini runs on an isolated GitHub Actions runner, works on a new branch, runs repository checks, and opens a draft pull request. It must not merge, deploy production, change repository settings, or modify secrets.

## Required GitHub configuration

In **Settings → Secrets and variables → Actions**, configure:

Repository secrets:
- `BOT_TOKEN` — Telegram Bot API token.
- `CLOUDFLARE_API_TOKEN` — scoped Cloudflare Workers API token.
- `CLOUDFLARE_ACCOUNT_ID` — Cloudflare account ID.
- `GITHUB_DISPATCH_TOKEN` — fine-grained GitHub token for this repository with **Contents: Read and write**. It is used only by the Worker to dispatch the Gemini task workflow. Never commit or paste it into chat.
- `GEMINI_API_KEY` — Gemini API key for the GitHub Actions Gemini CLI runner.

Repository variables:
- `OWNER_TELEGRAM_ID` — numeric Telegram user ID of the only person allowed to submit developer tasks.
- `GITHUB_REPOSITORY` — `verycegrei-commits/-mc-builds-app.`
- `GEMINI_MODEL` — optional Gemini model identifier supported by the action.
- `CRAFTIX_WORKER_URL` — HTTPS URL for the deployed Worker.

The owner ID must be configured in both the Worker environment and the repository variable. Configure Worker secrets/vars in Cloudflare:
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_WEBHOOK_SECRET`
- `OWNER_TELEGRAM_ID`
- `GITHUB_DISPATCH_TOKEN`
- `GITHUB_REPOSITORY`

Do not use a broad classic PAT. The GitHub dispatch token should be fine-grained and limited to this repository. The repository Actions token used by the workflow has only contents and pull-request write permissions. No token value should be exposed in logs or committed files.

## Task flow

1. Owner sends `/dev <task>` to the bot in a private chat.
2. Worker verifies the Telegram sender ID and sends a `repository_dispatch` event.
3. The workflow independently checks the requester ID against `OWNER_TELEGRAM_ID`.
4. Gemini checks out `main`, creates an isolated `gemini/task-<run-id>` branch, edits and tests the project.
5. GitHub Actions runs final checks and opens a draft PR. No merge or production deployment occurs.
6. The task report is attached as a workflow artifact and included in the PR.

The first task requires the secrets and variables above. Until they are configured, `/dev` cannot start a run.

## Deployment

- Pull requests run syntax checks and automated tests only.
- The bot deployment job is restricted to pushes to `main` or a manual run explicitly started from `main`.
- The deployment workflow requires the configured Cloudflare and Telegram secrets.

## Local checks

```bash
node --check bot/worker.mjs
node --check bot/configure.mjs
node --test bot/tests/*.test.mjs
```
