import type { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.status(200).json({
    status: 'ok',
    appName: 'MultiChat Pro',
    backend: 'vercel-function',
    timestamp: new Date().toISOString(),
    aiEngine: {
      geminiConfigured: !!process.env.GEMINI_API_KEY,
      openaiConfigured: !!(process.env.OPENAI_API_KEY_1 || process.env.OPENAI_API_KEY),
      claudeConfigured: !!(process.env.CLAUDE_API_KEY_1 || process.env.ANTHROPIC_API_KEY),
      qwenConfigured: !!(process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY),
      dolaConfigured: !!(process.env.DOLA_API_URL && process.env.DOLA_API_KEY)
    }
  });
}
