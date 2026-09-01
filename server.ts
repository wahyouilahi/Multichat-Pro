import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '10mb' }));

// Shared Gemini Client with telemetry
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return geminiClient;
}

// ----------------------------------------------------
// Health Check Endpoint
// ----------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    appName: 'OmniDesk AI',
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
// ----------------------------------------------------
// The browser NEVER calls provider APIs directly. API keys stay server-side.
// No fake/simulated response is returned: an unavailable provider is an error.

const PROVIDERS: Record<string, { name: string; model: string }> = {
  chatgpt: { name: 'ChatGPT', model: process.env.OPENAI_MODEL || 'gpt-4o' },
  claude: { name: 'Claude AI', model: process.env.CLAUDE_MODEL || 'claude-sonnet-4-6' },
  aistudio: { name: 'Google AI Studio', model: process.env.GEMINI_MODEL || 'gemini-3.7-flash' },
  qwen: { name: 'Qwen', model: process.env.QWEN_MODEL || 'qwen-2.5-72b' },
  dola: { name: 'Dola', model: process.env.DOLA_MODEL || 'dola-assistant-v2' }
};

const DEFAULT_SYSTEM_PROMPT =
  'You are a helpful AI assistant. Follow the user instruction directly. Answer naturally in the user’s language. Do not introduce yourself, do not describe your integration, and do not add analysis/recommendation sections unless the user asks for them.';

function providerMeta(provider: string) {
  return PROVIDERS[provider] || { name: provider, model: 'auto' };
}


const AI_REQUEST_TIMEOUT_MS = Number(process.env.AI_REQUEST_TIMEOUT_MS || 60000);
function withTimeout(ms: number = AI_REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

async function fetchWithTimeout(url: string, init: RequestInit = {}) {
  const t = withTimeout();
  try {
    return await fetch(url, { ...init, signal: t.signal });
  } finally {
    t.clear();
  }
}

function estimateTokens(text: string) {
  return Math.max(1, Math.ceil(text.length / 4));
}

async function callOpenAI(message: string, model: string, systemPrompt: string, temperature: number, history: any[] = []) {
  const apiKey = process.env.OPENAI_API_KEY_1 || process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY_1 / OPENAI_API_KEY belum dikonfigurasi.');

  const resp = await fetchWithTimeout('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      instructions: systemPrompt,
      input: [
        ...history.filter((m: any) => m.role === 'user' || m.role === 'assistant').map((m: any) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: [{ type: 'input_text', text: String(m.content || '') }]
        })),
        { role: 'user', content: [{ type: 'input_text', text: message }] }
      ],
      temperature,
      max_output_tokens: 4096
    })
  });

  const data: any = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(`OpenAI API: ${data?.error?.message || resp.statusText}`);
  }

  const text =
    data.output_text ||
    data.output?.flatMap((item: any) => item.content || [])
      ?.filter((c: any) => c.type === 'output_text')
      ?.map((c: any) => c.text)
      ?.join('') ||
    '';

  if (!text) throw new Error('OpenAI mengembalikan respons kosong.');
  return { text, usage: data.usage };
}

async function callAnthropic(message: string, model: string, systemPrompt: string, temperature: number, history: any[] = []) {
  const apiKey = process.env.CLAUDE_API_KEY_1 || process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('CLAUDE_API_KEY_1 / ANTHROPIC_API_KEY belum dikonfigurasi.');

  const resp = await fetchWithTimeout('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [
        ...history.filter((m: any) => m.role === 'user' || m.role === 'assistant').map((m: any) => ({ role: m.role, content: String(m.content || '') })),
        { role: 'user', content: message }
      ]
    })
  });

  const data: any = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(`Anthropic API: ${data?.error?.message || resp.statusText}`);
  }

  const text = (data.content || [])
    .filter((item: any) => item.type === 'text')
    .map((item: any) => item.text)
    .join('');

  if (!text) throw new Error('Claude mengembalikan respons kosong.');
  return { text, usage: data.usage };
}

async function callQwen(message: string, model: string, systemPrompt: string, temperature: number, history: any[] = []) {
  const apiKey = process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY;
  if (!apiKey) throw new Error('QWEN_API_KEY / DASHSCOPE_API_KEY belum dikonfigurasi.');

  // DashScope OpenAI-compatible endpoint.
  const baseUrl = process.env.QWEN_BASE_URL || 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1';
  const resp = await fetchWithTimeout(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature,
      messages: [
        { role: 'system', content: systemPrompt },
        ...history.filter((m: any) => m.role === 'user' || m.role === 'assistant').map((m: any) => ({ role: m.role, content: String(m.content || '') })),
        { role: 'user', content: message }
      ]
    })
  });

  const data: any = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(`Qwen API: ${data?.error?.message || resp.statusText}`);
  }

  const text = data.choices?.[0]?.message?.content || '';
  if (!text) throw new Error('Qwen mengembalikan respons kosong.');
  return { text, usage: data.usage };
}

async function callGemini(message: string, model: string, systemPrompt: string, temperature: number, history: any[] = []) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi.');
  }

  const ai = getGeminiClient();
  if (!ai) throw new Error('Google AI Studio client belum siap.');

  const response = await ai.models.generateContent({
    model,
    contents: [
      ...history.filter((m: any) => m.role === 'user' || m.role === 'assistant').map((m: any) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '') }]
      })),
      { role: 'user', parts: [{ text: message }] }
    ],
    config: {
      systemInstruction: systemPrompt
    }
  });

  const text = response.text || '';
  if (!text) throw new Error('Gemini mengembalikan respons kosong.');
  return { text, usage: (response as any).usageMetadata };
}

async function callDola(message: string, model: string, systemPrompt: string, temperature: number, history: any[] = []) {
  // Dola does not have a universally supported public API contract in this app.
  // If the deployment provides a Dola-compatible gateway, configure it explicitly.
  const url = process.env.DOLA_API_URL;
  const apiKey = process.env.DOLA_API_KEY;

  if (!url || !apiKey) {
    throw new Error('Dola API belum dikonfigurasi. Isi DOLA_API_URL dan DOLA_API_KEY untuk mengaktifkan Dola.');
  }

  const resp = await fetchWithTimeout(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      message,
      systemPrompt,
      temperature,
      history
    })
  });

  const data: any = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(`Dola API: ${data?.error?.message || resp.statusText}`);
  }

  const text = data.message || data.text || data.reply || data.output || '';
  if (!text) throw new Error('Dola mengembalikan respons kosong.');
  return { text, usage: data.usage };
}

async function callProvider(
  provider: string,
  message: string,
  model: string,
  systemPrompt: string,
  temperature: number,
  history: any[] = []
) {
  const hasOpenAI = !!(process.env.OPENAI_API_KEY_1 || process.env.OPENAI_API_KEY);
  const hasClaude = !!(process.env.CLAUDE_API_KEY_1 || process.env.ANTHROPIC_API_KEY);
  const hasQwen = !!(process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY);
  const hasDola = !!(process.env.DOLA_API_URL && process.env.DOLA_API_KEY);
  const hasGemini = !!process.env.GEMINI_API_KEY;

  if ((provider === 'chatgpt' || provider === 'chatgpt_1' || provider === 'chatgpt_2') && hasOpenAI) {
    return callOpenAI(message, model, systemPrompt, temperature, history);
  }
  if ((provider === 'claude' || provider === 'claude_1' || provider === 'claude_2') && hasClaude) {
    return callAnthropic(message, model, systemPrompt, temperature, history);
  }
  if (provider === 'qwen' && hasQwen) {
    return callQwen(message, model, systemPrompt, temperature, history);
  }
  if (provider === 'dola' && hasDola) {
    return callDola(message, model, systemPrompt, temperature, history);
  }
  if (provider === 'aistudio' && hasGemini) {
    return callGemini(message, model || 'gemini-3.7-flash', systemPrompt, temperature, history);
  }

  if (provider === 'dola') {
    throw new Error('Dola API belum dikonfigurasi. Isi DOLA_API_URL dan DOLA_API_KEY.');
  }
  if (provider.startsWith('chatgpt')) {
    throw new Error('OpenAI API belum dikonfigurasi. Isi OPENAI_API_KEY atau OPENAI_API_KEY_1.');
  }
  if (provider.startsWith('claude')) {
    throw new Error('Claude API belum dikonfigurasi. Isi ANTHROPIC_API_KEY atau CLAUDE_API_KEY_1.');
  }
  if (provider === 'qwen') {
    throw new Error('Qwen API belum dikonfigurasi. Isi QWEN_API_KEY atau DASHSCOPE_API_KEY.');
  }
  if (provider === 'aistudio') {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi.');
  }

  throw new Error(`AI Provider "${provider}" belum dikonfigurasi.`);
}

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
            tokens: estimateTokens(prompt + text)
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
