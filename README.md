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
