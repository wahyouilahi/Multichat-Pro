// MultiChat Pro - real AI gateway client.
// IMPORTANT: this module never fabricates an AI answer. If the server/provider is
// unavailable, the request fails so the UI can show the real configuration error.

export type AIProvider = 'aistudio' | 'chatgpt' | 'claude' | 'dola' | 'qwen';

export interface AIHistoryMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AIChatOptions {
  provider: AIProvider | string;
  message: string;
  model?: string;
  systemPrompt?: string;
  temperature?: number;
  webSearch?: boolean;
  deepThinking?: boolean;
  history?: AIHistoryMessage[];
}

export interface AIChatResponse {
  success: boolean;
  provider: string;
  providerName: string;
  model: string;
  message: string;
  reply: string;
  text: string;
  durationMs: number;
  isFallback?: boolean;
  fallbackNote?: string;
  tokenUsage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  source?: 'server_provider';
}

export interface AICompareItem {
  provider: string;
  providerName: string;
  model: string;
  status: 'success' | 'error' | 'loading';
  text: string;
  response: string;
  durationMs: number;
  tokens: number;
  isFallback?: boolean;
  fallbackNote?: string;
  error?: string;
}

export interface AICompareResponse {
  success: boolean;
  prompt: string;
  results: AICompareItem[];
  executedAt: string;
}

const PROVIDER_NAMES: Record<string, { name: string; defaultModel: string }> = {
  aistudio: { name: 'Google AI Studio', defaultModel: 'gemini-3.7-flash' },
  chatgpt: { name: 'ChatGPT', defaultModel: 'gpt-4o' },
  claude: { name: 'Claude AI', defaultModel: 'claude-sonnet-4-6' },
  dola: { name: 'Dola', defaultModel: 'dola-assistant-v2' },
  qwen: { name: 'Qwen', defaultModel: 'qwen-2.5-72b' }
};

function getDefaultModel(provider: string) {
  return PROVIDER_NAMES[provider]?.defaultModel || 'auto';
}

// Optional separate backend URL for static frontend hosting. Leave empty for same-origin
// deployments (Vercel Functions / Express / Cloud Run), which is the recommended mode.
const API_BASE_URL = String((import.meta as any).env?.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/$/, '');

function apiUrl(path: string) {
  return `${API_BASE_URL}${path}`;
}

export async function executeAIChat(options: AIChatOptions): Promise<AIChatResponse> {
  const provider = options.provider || 'aistudio';
  const model = options.model || getDefaultModel(provider);

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 95000);

  let response: Response;
  try {
    response = await fetch(apiUrl('/api/ai/chat'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
      provider,
      message: options.message,
      model,
      systemPrompt: options.systemPrompt,
      temperature: options.temperature ?? 0.7,
      webSearch: options.webSearch,
      deepThinking: options.deepThinking,
        history: options.history || []
      })
    });
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      throw new Error('AI tidak merespons dalam 95 detik. Periksa API key, model, atau koneksi provider.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }

  const contentType = response.headers.get('content-type') || '';
  let data: any = null;
  try {
    if (contentType.includes('application/json')) data = await response.json();
    else {
      const raw = await response.text();
      if (raw.trim().startsWith('<!doctype') || raw.trim().startsWith('<html')) {
        throw new Error('Endpoint /api/ai/chat tidak ditemukan di server deployment. Pastikan Vercel Functions/server backend ikut ter-deploy.');
      }
      throw new Error(raw.slice(0, 240) || `Server mengembalikan HTTP ${response.status} tanpa JSON.`);
    }
  } catch (parseError: any) {
    if (parseError?.message?.includes('Endpoint /api/ai/chat')) throw parseError;
    if (!response.ok) throw new Error(`AI gateway gagal (HTTP ${response.status}).`);
    throw new Error(`AI gateway mengembalikan respons yang tidak valid (HTTP ${response.status}).`);
  }

  if (!response.ok || !data?.success) {
    throw new Error(
      data?.error ||
      `AI provider "${provider}" gagal merespons (HTTP ${response.status}).`
    );
  }

  const text = data.message || data.reply || data.text || data.response || '';
  if (!text) {
    throw new Error(`Provider "${provider}" mengembalikan respons kosong.`);
  }

  return {
    success: true,
    provider: data.provider || provider,
    providerName: data.providerName || PROVIDER_NAMES[provider]?.name || provider,
    model: data.model || model,
    message: text,
    reply: text,
    text,
    durationMs: data.durationMs || 0,
    isFallback: data.isFallback || false,
    fallbackNote: data.fallbackNote,
    tokenUsage: data.tokenUsage || {
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0
    },
    source: 'server_provider'
  };
}

export async function executeAICompare(
  prompt: string,
  providers: string[]
): Promise<AICompareResponse> {
  const response = await fetch(apiUrl('/api/ai/compare'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, providers })
  });

  let data: any = null;
  try {
    data = await response.json();
  } catch {
    // handled below
  }

  if (!response.ok || !data?.success || !Array.isArray(data.results)) {
    throw new Error(
      data?.error || `AI Compare gagal (HTTP ${response.status}).`
    );
  }

  const results: AICompareItem[] = data.results.map((r: any) => {
    const text = r.text || r.response || r.reply || r.message || '';
    return {
      provider: r.provider,
      providerName: r.providerName || PROVIDER_NAMES[r.provider]?.name || r.provider,
      model: r.model || getDefaultModel(r.provider),
      status: r.status || 'success',
      text,
      response: text,
      durationMs: r.durationMs || 0,
      tokens: r.tokens || 0,
      isFallback: r.isFallback,
      fallbackNote: r.fallbackNote,
      error: r.error
    };
  });

  return {
    success: true,
    prompt,
    results,
    executedAt: data.executedAt || new Date().toISOString()
  };
}
