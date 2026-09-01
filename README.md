# MultiChat Pro

MultiChat Pro is a multi-provider AI workspace with a unified chat UI.

## Important AI architecture

The app must call the real provider APIs. It no longer generates fake provider responses in the browser. If a provider is not configured, the UI shows the connector error instead of pretending to be ChatGPT, Claude, Qwen, Gemini, or Dola.

For Vercel, the API functions are:

- `/api/ai/chat`
- `/api/ai/compare`

They are implemented under `api/ai/` and share the provider adapter in `src/server/aiProvider.ts`.

## Environment variables

Configure these in **Vercel → Project → Settings → Environment Variables** (do not put real API keys in source code):

```text
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.7-flash

OPENAI_API_KEY=
OPENAI_MODEL=gpt-5.6-luna
OPENAI_MODEL_FAST=gpt-5.6-luna

ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=claude-sonnet-5
ANTHROPIC_MODEL_FAST=claude-haiku-4-5
ANTHROPIC_MAX_TOKENS=4096

DASHSCOPE_API_KEY=
QWEN_MODEL=qwen3.8-max
QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1

# Optional, only if you have an authorized Dola-compatible API endpoint
DOLA_API_URL=
DOLA_API_KEY=
DOLA_MODEL=dola-assistant-v2
```

## Local development

```bash
npm install
npm run dev
```

For a local `.env`, copy `.env.example` to `.env` and fill in the keys.

## Deploy to Vercel

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Add the provider API keys as Vercel Environment Variables.
4. Redeploy.
5. Test `/api/health` and then send a simple prompt such as `buatkan pantun Indonesia merdeka`.

## Security

API keys stay server-side. Do not add them to `VITE_*` variables or browser code.
