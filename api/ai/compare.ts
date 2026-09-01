import type { VercelRequest, VercelResponse } from '@vercel/node';
import { callProvider, estimateTokens, providerMeta } from '../../src/server/aiGateway';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ success: false, error: 'Method not allowed' });
  try {
    const { prompt, providers = ['chatgpt', 'claude', 'aistudio', 'dola', 'qwen'] } = req.body || {};
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) return res.status(400).json({ success: false, error: 'Prompt is required' });
    const systemPrompt = 'Answer the user’s request directly and naturally. Do not introduce yourself, do not mention MultiChat Pro, and do not fabricate capabilities.';
    const results = await Promise.all((Array.isArray(providers) ? providers : []).map(async (providerId: string) => {
      const started = Date.now();
      const meta = providerMeta(providerId);
      try {
        const result = await callProvider(providerId, prompt.trim(), meta.model, systemPrompt, 0.7, []);
        return {
          provider: providerId,
          providerName: meta.name,
          model: meta.model,
          status: 'success',
          text: result.text,
          response: result.text,
          reply: result.text,
          message: result.text,
          durationMs: Date.now() - started,
          tokens: estimateTokens(prompt + result.text),
          isFallback: result.isFallback || false,
          fallbackNote: result.fallbackNote || undefined
        };
      } catch (error: any) {
        return { provider: providerId, providerName: meta.name, model: meta.model, status: 'error', text: '', response: '', reply: '', message: '', error: error?.message || 'Provider gagal merespons.', durationMs: Date.now() - started, tokens: 0 };
      }
    }));
    return res.status(200).json({ success: true, prompt: prompt.trim(), results, executedAt: new Date().toISOString() });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error?.message || 'Internal AI Compare error' });
  }
}
