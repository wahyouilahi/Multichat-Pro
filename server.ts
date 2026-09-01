import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  callProvider, estimateTokens, getProviderMeta, normalizeSystemPrompt, providerConfigured, PROVIDERS
} from './src/server/aiProvider';

const app = express();
const PORT = Number(process.env.PORT || 3000);
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok', appName: 'MultiChat Pro', version: '2.0.0', timestamp: new Date().toISOString(),
    aiEngine: Object.fromEntries(Object.keys(PROVIDERS).map(id => [id, providerConfigured(id)]))
  });
});

app.post('/api/ai/chat', async (req, res) => {
  const startTime = Date.now();
  try {
    const { provider = 'aistudio', message, model, systemPrompt, temperature = 0.7 } = req.body;
    if (!message || typeof message !== 'string') return res.status(400).json({ success: false, error: 'Message content is required' });
    const meta = getProviderMeta(provider, model);
    const selectedModel = model || meta.model;
    const safeTemperature = Math.min(1, Math.max(0, Number(temperature) || 0.7));
    const output = await callProvider(provider, message, selectedModel, normalizeSystemPrompt(systemPrompt), safeTemperature);
    return res.json({ success: true, provider, providerName: meta.name, model: selectedModel, message: output, reply: output, text: output, response: output, durationMs: Date.now() - startTime, tokenUsage: estimateTokens(message, output) });
  } catch (error: any) {
    console.error('AI Chat Error:', error);
    return res.status(502).json({ success: false, provider: req.body?.provider || 'unknown', error: error?.message || 'AI provider error' });
  }
});

app.post('/api/ai/compare', async (req, res) => {
  try {
    const { prompt, providers = ['chatgpt', 'claude', 'aistudio', 'dola', 'qwen'], systemPrompt, temperature = 0.7 } = req.body;
    if (!prompt || typeof prompt !== 'string') return res.status(400).json({ success: false, error: 'Prompt is required' });
    const finalPrompt = normalizeSystemPrompt(systemPrompt);
    const safeTemperature = Math.min(1, Math.max(0, Number(temperature) || 0.7));
    const results = await Promise.all(providers.map(async (providerId: string) => {
      const start = Date.now(); const meta = getProviderMeta(providerId);
      try {
        const output = await callProvider(providerId, prompt, meta.model, finalPrompt, safeTemperature);
        return { provider: providerId, providerName: meta.name, model: meta.model, status: 'success' as const, response: output, text: output, reply: output, message: output, durationMs: Date.now() - start, tokens: estimateTokens(prompt, output).totalTokens };
      } catch (error: any) {
        const output = `Tidak tersedia: ${error?.message || 'provider error'}`;
        return { provider: providerId, providerName: meta.name, model: meta.model, status: 'error' as const, response: output, text: output, durationMs: Date.now() - start, tokens: 0 };
      }
    }));
    return res.json({ success: true, prompt, results, executedAt: new Date().toISOString() });
  } catch (error: any) {
    console.error('AI Compare Error:', error);
    return res.status(500).json({ success: false, error: error?.message || 'Internal AI Compare error' });
  }
});

app.post('/api/messages/send', (req, res) => {
  try {
    const { conversationId, text, platform } = req.body;
    if (!text || typeof text !== 'string') return res.status(400).json({ success: false, error: 'Message text is required' });
    const newMessage = { id: `m_out_${Date.now()}`, conversationId: conversationId || 'conv_1', sender: 'me', text, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), status: 'sent', platform: platform || 'whatsapp_1' };
    return res.json({ success: true, message: newMessage, deliveryStatus: 'delivered_to_gateway', gatewayAckTime: new Date().toISOString() });
  } catch (error: any) { return res.status(500).json({ success: false, error: error?.message }); }
});

app.get('/api/integrations/qr/:instanceId', (req, res) => {
  const { instanceId } = req.params;
  const simulatedQR = `2@${Date.now()}==${Buffer.from(instanceId).toString('base64')}==OmniDeskSecretKeyPayload`;
  res.json({ success: true, instanceId, qrData: simulatedQR, expiresInSeconds: 45, generatedAt: new Date().toISOString() });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }
  app.listen(PORT, '0.0.0.0', () => console.log(`🚀 MultiChat Pro server running on http://localhost:${PORT}`));
}

startServer();
