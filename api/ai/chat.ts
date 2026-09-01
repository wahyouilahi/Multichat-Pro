import type { VercelRequest, VercelResponse } from '@vercel/node';
import { callProvider, DEFAULT_SYSTEM_PROMPT, estimateTokens, providerMeta } from '../../src/server/aiGateway';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ success: false, error: 'Method not allowed' });
  const startTime = Date.now();
  try {
    const { provider = 'aistudio', message, model, systemPrompt, temperature = 0.7, history = [] } = req.body || {};
    if (!message || typeof message !== 'string' || !message.trim()) return res.status(400).json({ success: false, error: 'Message content is required' });
    const meta = providerMeta(provider);
    const selectedModel = model || meta.model;
    const prompt = message.trim();
    const cleanSystemPrompt = typeof systemPrompt === 'string' && systemPrompt.trim() ? systemPrompt.trim() : DEFAULT_SYSTEM_PROMPT;
    const result = await callProvider(provider, prompt, selectedModel, cleanSystemPrompt, Number(temperature) || 0.7, Array.isArray(history) ? history.slice(-40) : []);
    const text = result.text;
    const usage: any = result.usage || {};
    return res.status(200).json({
      success: true, provider, providerName: meta.name, model: selectedModel,
      message: text, reply: text, text, response: text,
      durationMs: Date.now() - startTime,
      isFallback: result.isFallback || false,
      fallbackNote: result.fallbackNote || undefined,
      tokenUsage: {
        promptTokens: usage.input_tokens || usage.prompt_tokens || estimateTokens(prompt),
        completionTokens: usage.output_tokens || usage.completion_tokens || estimateTokens(text),
        totalTokens: usage.total_tokens || (usage.input_tokens || usage.prompt_tokens || estimateTokens(prompt)) + (usage.output_tokens || usage.completion_tokens || estimateTokens(text))
      }
    });
  } catch (error: any) {
    console.error('[Vercel AI CHAT]', error);
    return res.status(502).json({ success: false, error: error?.name === 'AbortError' ? 'Permintaan AI melebihi batas waktu 60 detik.' : (error?.message || 'AI provider request failed') });
  }
}
