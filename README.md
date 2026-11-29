# Dinner Planner

App that suggests meals based on the ingredients you have at home.
Works in Polish and English. Built-in recipes are matched locally, and
additional recipes can be generated with AI.

## Quick start

Requirements: [Node.js](https://nodejs.org/) 18 or newer. No packages to
install — `npm start` runs with zero dependencies.

```bash
cp .env.example .env   # then edit .env, see "AI providers" below
npm start
```

Open http://localhost:3000, type the ingredients you have (comma separated)
and click **Suggest Meals**. Matching is instant and needs no AI — it runs
against the built-in recipes in `recipes.js`. Click **Generate More (AI)**
for additional suggestions from the configured AI provider.

## AI providers

Recipe generation is done by a server-side proxy. The browser never sees
any API key: it only talks to your own server, which adds the key before
calling the provider.

Supported providers:

| Provider | Needs | Configured via |
|---|---|---|
| Mistral | API key ([console.mistral.ai](https://console.mistral.ai/)) | `MISTRAL_API_KEY` |
| OpenAI / ChatGPT | API key ([platform.openai.com](https://platform.openai.com/)) | `OPENAI_API_KEY` |
| Anthropic / Claude | API key ([console.anthropic.com](https://console.anthropic.com/)) | `ANTHROPIC_API_KEY` |
| Google / Gemini | API key ([aistudio.google.com](https://aistudio.google.com/)) | `GOOGLE_API_KEY` |
| LM Studio (local) | No key, runs on your machine | see below |

All keys go into the `.env` file (gitignored — never commit it). A provider
appears in the dropdown next to the **Generate More (AI)** button as soon as
its key is set; blank the key out to disable it. You can also pin a specific
model per provider, e.g. `MISTRAL_MODEL=mistral-small-latest`.

### Local models with LM Studio

No key and no cloud account needed:

1. Install [LM Studio](https://lmstudio.ai/) and download a chat model.
2. In LM Studio, start the server (Developer tab, default port 1234).
3. Refresh the app — **LM Studio (local)** appears in the dropdown whenever
   the server is running with a usable chat model loaded, and disappears
   when you stop it.

If your LM Studio server uses another port or machine, set `LMSTUDIO_URL`
in `.env`. To pin a specific downloaded model, set `LMSTUDIO_MODEL`
(otherwise the app picks a chat model automatically).

## Configuration reference (.env)

```text
MISTRAL_API_KEY=      # cloud provider keys — only the ones you want
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GOOGLE_API_KEY=
LMSTUDIO_URL=http://localhost:1234   # local LM Studio server
LMSTUDIO_MODEL=                      # empty = auto-pick a loaded chat model

# Optional model overrides
MISTRAL_MODEL=mistral-small-latest
OPENAI_MODEL=gpt-4o-mini
ANTHROPIC_MODEL=claude-3-5-haiku-latest
GOOGLE_MODEL=gemini-2.0-flash
```

`.env` is read once at server startup — restart with `npm start` after
changing it.

## Troubleshooting

- **Port 3000 already in use** — an old server instance is still running.
  Stop it (Ctrl+C in its terminal, or `kill <PID>`) and start again.
- **The AI button or dropdown is missing** — the server has no provider:
  add a key to `.env` and restart, or start the LM Studio server.
- **"AI generation failed"** — check the terminal where the server runs;
  the real cause is logged there (invalid key, model not loaded, ...).
- **Deploying** — set the API keys as environment variables or secrets in
  your hosting platform instead of using a `.env` file.

## Project structure

```text
server.js        Node server (no dependencies): static files + AI proxy
app.js           Frontend logic: matching, saved recipes, shopping list
recipes.js       Built-in bilingual recipe database
index.html       Single-page UI
style.css        Styles
translations/    UI translations (en.json, pl.json)
.env.example     Template for provider configuration
```
