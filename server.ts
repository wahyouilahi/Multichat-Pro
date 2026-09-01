import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { callProvider, DEFAULT_SYSTEM_PROMPT, estimateTokens, providerMeta } from './src/server/aiGateway';

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '10mb' }));

// ----------------------------------------------------
// Health Check Endpoint
// ----------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    appName: 'MultiChat Pro',
    backend: 'express',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    aiEngine: {
      geminiConfigured: !!process.env.GEMINI_API_KEY,
      openaiConfigured: !!(process.env.OPENAI_API_KEY_1 || process.env.OPENAI_API_KEY),
      claudeConfigured: !!(process.env.CLAUDE_API_KEY_1 || process.env.ANTHROPIC_API_KEY),
      qwenConfigured: !!(process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY),
      dolaConfigured: !!(process.env.DOLA_API_URL && process.env.DOLA_API_KEY),
      activeChannels: 9
    }
  });
});

// ----------------------------------------------------
// Real multi-provider AI gateway
// Shared implementation is used by Express and Vercel API functions.
// ----------------------------------------------------

// ----------------------------------------------------
// AI Chat Endpoint (single selected provider)
// ----------------------------------------------------
app.post('/api/ai/chat', async (req, res) => {
  const startTime = Date.now();

  try {
    const {
      provider = 'aistudio',
      message,
      model,
      systemPrompt,
      temperature = 0.7,
      history = []
    } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Message content is required'
      });
    }

    const meta = providerMeta(provider);
    const selectedModel = model || meta.model;
    const prompt = message.trim();
    const cleanSystemPrompt =
      typeof systemPrompt === 'string' && systemPrompt.trim()
        ? systemPrompt.trim()
        : DEFAULT_SYSTEM_PROMPT;

    const result = await callProvider(
      provider,
      prompt,
      selectedModel,
      cleanSystemPrompt,
      Number(temperature) || 0.7,
      Array.isArray(history) ? history.slice(-40) : []
    );

    const text = result.text;
    const usage = result.usage || {};

    return res.json({
      success: true,
      provider,
      providerName: meta.name,
      model: selectedModel,
      message: text,
      reply: text,
      text,
      response: text,
      durationMs: Date.now() - startTime,
      isFallback: result.isFallback || false,
      fallbackNote: result.fallbackNote || undefined,
      tokenUsage: {
        promptTokens: usage.input_tokens || usage.prompt_tokens || estimateTokens(prompt),
        completionTokens: usage.output_tokens || usage.completion_tokens || estimateTokens(text),
        totalTokens:
          usage.total_tokens ||
          (usage.input_tokens || usage.prompt_tokens || estimateTokens(prompt)) +
          (usage.output_tokens || usage.completion_tokens || estimateTokens(text))
      }
    });
  } catch (error: any) {
    console.error('[AI CHAT]', error);
    const message = error?.name === 'AbortError'
      ? 'Permintaan AI melebihi batas waktu 60 detik. Periksa API key, model, dan koneksi provider.'
      : (error?.message || 'AI provider request failed');
    return res.status(502).json({
      success: false,
      error: message
    });
  }
});

// ----------------------------------------------------
// AI Compare Endpoint (real parallel provider calls)
// ----------------------------------------------------
app.post('/api/ai/compare', async (req, res) => {
  try {
    const {
      prompt,
      providers = ['chatgpt', 'claude', 'aistudio', 'dola', 'qwen']
    } = req.body;

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Prompt is required'
      });
    }

    const systemPrompt =
      'Answer the user’s request directly and naturally. Do not introduce yourself, do not mention MultiChat Pro, and do not fabricate capabilities.';

    const results = await Promise.all(
      providers.map(async (providerId: string) => {
        const startTime = Date.now();
        const meta = providerMeta(providerId);
        const selectedModel = meta.model;

        try {
          const result = await callProvider(
            providerId,
            prompt.trim(),
            selectedModel,
            systemPrompt,
            0.7
          );

          const text = result.text;
          return {
            provider: providerId,
            providerName: meta.name,
            model: selectedModel,
            status: 'success',
            response: text,
            text,
            reply: text,
            message: text,
            durationMs: Date.now() - startTime,
            tokens: estimateTokens(prompt + text),
            isFallback: result.isFallback || false,
            fallbackNote: result.fallbackNote || undefined
          };
        } catch (error: any) {
          return {
            provider: providerId,
            providerName: meta.name,
            model: selectedModel,
            status: 'error',
            response: '',
            text: '',
            reply: '',
            message: '',
            error: error?.message || 'Provider gagal merespons.',
            durationMs: Date.now() - startTime,
            tokens: 0
          };
        }
      })
    );

    return res.json({
      success: true,
      prompt: prompt.trim(),
      results,
      executedAt: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('[AI COMPARE]', error);
    return res.status(500).json({
      success: false,
      error: error?.message || 'Internal AI Compare error'
    });
  }
});

// ----------------------------------------------------
// Message Reply / Send Universal Endpoint
// ----------------------------------------------------
app.post('/api/messages/send', (req, res) => {
  try {
    const { conversationId, text, platform, recipientId } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ success: false, error: 'Message text is required' });
    }

    const newMessage = {
      id: `m_out_${Date.now()}`,
      conversationId: conversationId || 'conv_1',
      sender: 'me',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent',
      platform: platform || 'whatsapp_1'
    };

    // Return instant simulated response from contact after short delay
    res.json({
      success: true,
      message: newMessage,
      deliveryStatus: 'delivered_to_gateway',
      gatewayAckTime: new Date().toISOString()
    });

  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------
// Integration QR Code Generator / Refresh Endpoint
// ----------------------------------------------------
app.get('/api/integrations/qr/:instanceId', (req, res) => {
  const { instanceId } = req.params;
  const simulatedQR = `2@${Date.now()}==${Buffer.from(instanceId).toString('base64')}==OmniDeskSecretKeyPayload`;
  res.json({
    success: true,
    instanceId,
    qrData: simulatedQR,
    expiresInSeconds: 45,
    generatedAt: new Date().toISOString()
  });
});

// ----------------------------------------------------
// Vite Middleware / Static serving
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 OmniDesk AI full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
