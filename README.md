<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/ba9c1117-9782-41a6-8085-acbd6fe8c201

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`


## AI Provider Routing (real API mode)

MultiChat Pro now uses `/api/ai/chat` as a server-side provider router. It does **not** generate fake/simulated answers when a provider is unavailable.

Configure provider credentials in `.env` (never in frontend/localStorage):

- `GEMINI_API_KEY` for Google AI Studio / Gemini
- `OPENAI_API_KEY` (or existing `OPENAI_API_KEY_1`) for ChatGPT/OpenAI
- `ANTHROPIC_API_KEY` (or existing `CLAUDE_API_KEY_1`) for Claude
- `QWEN_API_KEY` / `DASHSCOPE_API_KEY` for Qwen DashScope
- `DOLA_API_URL` + `DOLA_API_KEY` only when an authorized Dola API/gateway is available

If a key is missing or an API call fails, the UI now shows the actual provider error instead of a generic bot response.

### Important

The AI chat mode sends the user's prompt directly to the selected provider. It no longer injects the old:
- "Halo! Saya adalah..."
- "Pertanyaan / Instruksi Anda"
- "Jawaban & Analisis Rekomendasi"
- "Gunakan AI Compare..."

templates into normal chat responses.

## Security and GitHub

- Never put real API keys in `.env.example`, source code, `localStorage`, or frontend bundles.
- Configure real credentials through Google AI Studio Secrets / deployment environment variables.
- `.env`, `.env.local`, and other local environment files are ignored by Git.
- If a secret has ever been committed or uploaded, revoke/rotate it at the provider and create a new secret.

## AI Workspace behavior

- AI threads are persisted centrally in `localStorage` under `multichat_ai_threads_v4`.
- The AI Workspace remains mounted while navigating to other application pages, so in-flight requests continue.
- Each provider has isolated thread history: Google AI Studio, ChatGPT, Claude, Dola, and Qwen.
- Provider portal mock screens delegate chat prompts to the canonical AI Workspace; they no longer fabricate fallback answers.
- AI Compare displays provider errors instead of inventing placeholder responses.

### Vercel deployment

The AI endpoints are implemented as real Vercel Functions under `api/ai/chat.ts` and `api/ai/compare.ts`, with a dedicated `api/health.ts` endpoint for deployment checks. The previous configuration referenced these functions without actually creating them; that caused `/api/ai/chat` to fall through to the SPA with HTTP 200 and made the UI report `gagal merespons (HTTP 200)`.

Set these environment variables in the deployment project (not in source code):
- `GEMINI_API_KEY`
- `OPENAI_API_KEY` (or `OPENAI_API_KEY_1`)
- `ANTHROPIC_API_KEY` (or `CLAUDE_API_KEY_1`)
- `QWEN_API_KEY` / `DASHSCOPE_API_KEY`
- `DOLA_API_URL` + `DOLA_API_KEY` only for an authorized Dola gateway

### Deployment checklist

Before testing the chat, open `/api/health` on the deployed domain. It must return JSON containing `"backend":"vercel-function"` (Vercel) or `"backend":"express"` (Cloud Run/Node). If it returns the app HTML instead, the backend was not deployed and `/api/ai/chat` will never work.

If the frontend is intentionally hosted separately from the backend, set `VITE_API_BASE_URL` to the backend origin and enable CORS on that backend. For the bundled deployment, leave it empty so the browser calls `/api/ai/chat` on the same origin.

After importing this version, configure secrets in the deployment environment. At minimum, set `GEMINI_API_KEY` for Google AI Studio. ChatGPT, Claude, and Qwen require their own provider credentials; Dola requires an authorized API/gateway because there is no generic public Dola API wired into this project.
