# MultiChat Pro — deployment checklist

## 1. Secrets

Configure secrets in the deployment environment, never in source files:

- `GEMINI_API_KEY`
- `OPENAI_API_KEY` or `OPENAI_API_KEY_1`
- `ANTHROPIC_API_KEY` or `CLAUDE_API_KEY_1`
- `QWEN_API_KEY` or `DASHSCOPE_API_KEY`
- `DOLA_API_URL` + `DOLA_API_KEY` only if you have an authorized Dola gateway

`GEMINI_MODEL=gemini-3.7-flash` is valid for the Gemini API.

## 2. Verify the backend BEFORE testing chat

Open:

`https://YOUR-DOMAIN/api/health`

Expected JSON includes:

- Vercel: `"backend":"vercel-function"`
- Cloud Run / Node: `"backend":"express"`

If you see the application's HTML instead, the frontend is deployed but the backend is not. Re-deploy the project with the `api/` directory and/or the Node server.

## 3. Vercel

The project root must contain:

- `package.json`
- `vercel.json`
- `api/ai/chat.ts`
- `api/ai/compare.ts`
- `api/health.ts`
- `src/`

After changing environment variables, create a new deployment. Do not test an old deployment.

## 4. Cloud Run / container

The included `Dockerfile` runs the Express server on port 8080. Configure the same secrets in Cloud Run and deploy a new revision.

## 5. Chat history

AI threads are stored in browser localStorage under `multichat_ai_threads_v4` and owned by `App`, so switching providers does not delete the previous provider's thread. The AI workspace remains mounted while navigating between providers.
