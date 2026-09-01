// Shared server-side AI gateway used by the Express server and Vercel functions.
// Never import this module from browser code.

export type ProviderId = 'aistudio' | 'chatgpt' | 'claude' | 'dola' | 'qwen';

export const PROVIDERS: Record<string, { name: string; model: string }> = {
  chatgpt: { name: 'ChatGPT', model: process.env.OPENAI_MODEL || 'gpt-4o' },
  claude: { name: 'Claude AI', model: process.env.CLAUDE_MODEL || 'claude-sonnet-4-6' },
  aistudio: { name: 'Google AI Studio', model: process.env.GEMINI_MODEL || 'gemini-3.7-flash' },
  qwen: { name: 'Qwen', model: process.env.QWEN_MODEL || 'qwen-2.5-72b' },
  dola: { name: 'Dola', model: process.env.DOLA_MODEL || 'dola-assistant-v2' }
};

export const DEFAULT_SYSTEM_PROMPT =
  'You are a helpful AI assistant. Follow the user instruction directly. Answer naturally in the user’s language. Do not introduce yourself, do not describe your integration, and do not add analysis/recommendation sections unless the user asks for them.';

export const AI_REQUEST_TIMEOUT_MS = Number(process.env.AI_REQUEST_TIMEOUT_MS || 60000);

export function providerMeta(provider: string) {
  return PROVIDERS[provider] || { name: provider, model: 'auto' };
}

export function estimateTokens(text: string) {
  return Math.max(1, Math.ceil(text.length / 4));
}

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

async function callOpenAI(message: string, model: string, systemPrompt: string, temperature: number, history: any[] = []) {
  const apiKey = process.env.OPENAI_API_KEY_1 || process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY belum dikonfigurasi.');

  const transcript = history
    .filter((m: any) => m.role === 'user' || m.role === 'assistant')
    .map((m: any) => `${m.role === 'assistant' ? 'Assistant' : 'User'}:\n${String(m.content || '')}`)
    .join('\n\n');
  const input = transcript ? `${transcript}\n\nUser:\n${message}` : message;

  const resp = await fetchWithTimeout('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, instructions: systemPrompt, input, temperature, max_output_tokens: 4096 })
  });

  const data: any = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(`OpenAI API (${resp.status}): ${data?.error?.message || resp.statusText}`);

  const text = data.output_text || data.output?.flatMap((item: any) => item.content || [])
    ?.filter((c: any) => c.type === 'output_text')?.map((c: any) => c.text)?.join('') || '';
  if (!text) throw new Error('OpenAI mengembalikan respons kosong.');
  return { text, usage: data.usage };
}

async function callAnthropic(message: string, model: string, systemPrompt: string, temperature: number, history: any[] = []) {
  const apiKey = process.env.CLAUDE_API_KEY_1 || process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY belum dikonfigurasi.');

  const messages = history.filter((m: any) => m.role === 'user' || m.role === 'assistant')
    .map((m: any) => ({ role: m.role, content: String(m.content || '') }));
  messages.push({ role: 'user', content: message });

  const resp = await fetchWithTimeout('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({ model, max_tokens: 4096, system: systemPrompt, temperature, messages })
  });

  const data: any = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(`Anthropic API (${resp.status}): ${data?.error?.message || resp.statusText}`);
  const text = (data.content || []).filter((item: any) => item.type === 'text').map((item: any) => item.text).join('');
  if (!text) throw new Error('Claude mengembalikan respons kosong.');
  return { text, usage: data.usage };
}

async function callQwen(message: string, model: string, systemPrompt: string, temperature: number, history: any[] = []) {
  const apiKey = process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY;
  if (!apiKey) throw new Error('QWEN_API_KEY / DASHSCOPE_API_KEY belum dikonfigurasi.');
  const baseUrl = process.env.QWEN_BASE_URL || 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1';
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.filter((m: any) => m.role === 'user' || m.role === 'assistant').map((m: any) => ({ role: m.role, content: String(m.content || '') })),
    { role: 'user', content: message }
  ];

  const resp = await fetchWithTimeout(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, temperature, messages })
  });
  const data: any = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(`Qwen API (${resp.status}): ${data?.error?.message || resp.statusText}`);
  const text = data.choices?.[0]?.message?.content || '';
  if (!text) throw new Error('Qwen mengembalikan respons kosong.');
  return { text, usage: data.usage };
}

async function callGemini(message: string, model: string, systemPrompt: string, temperature: number, history: any[] = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY belum dikonfigurasi.');

  // Gemini 3.7 Flash is GA. Google recommends the Interactions API for new
  // applications and specifically recommends it for 3.7. We use the stateless
  // form here because MultiChat owns thread history in localStorage.
  const transcript = history
    .filter((m: any) => m.role === 'user' || m.role === 'assistant')
    .map((m: any) => `${m.role === 'assistant' ? 'Assistant' : 'User'}:\n${String(m.content || '')}`)
    .join('\n\n');
  const input = transcript ? `${transcript}\n\nUser:\n${message}` : message;

  const resp = await fetchWithTimeout('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      model: model || 'gemini-3.7-flash',
      store: false,
      system_instruction: systemPrompt,
      input,
      generation_config: { thinking_level: 'low' }
    })
  });

  const data: any = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(`Gemini API (${resp.status}): ${data?.error?.message || resp.statusText}`);
  }
  const text = data.output_text || data.steps?.slice?.().reverse?.().find((s: any) => s.type === 'model_output')?.content?.filter?.((c: any) => c.type === 'text')?.map?.((c: any) => c.text)?.join?.('') || '';
  if (!text) {
    const status = data.status ? ` status=${data.status}` : '';
    throw new Error(`Gemini mengembalikan respons kosong.${status}`);
  }
  return { text, usage: data.usage_metadata || data.usageMetadata || {} };
}

async function callDola(message: string, model: string, systemPrompt: string, temperature: number, history: any[] = []) {
  const url = process.env.DOLA_API_URL;
  const apiKey = process.env.DOLA_API_KEY;
  if (!url || !apiKey) throw new Error('Dola API belum dikonfigurasi. Isi DOLA_API_URL dan DOLA_API_KEY.');
  const resp = await fetchWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, message, systemPrompt, temperature, history })
  });
  const data: any = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(`Dola API (${resp.status}): ${data?.error?.message || resp.statusText}`);
  const text = data.message || data.text || data.reply || data.output || '';
  if (!text) throw new Error('Dola mengembalikan respons kosong.');
  return { text, usage: data.usage };
}

export async function callProvider(provider: string, message: string, model: string, systemPrompt: string, temperature: number, history: any[] = []) {
  switch (provider) {
    case 'chatgpt': case 'chatgpt_1': case 'chatgpt_2': return callOpenAI(message, model, systemPrompt, temperature, history);
    case 'claude': case 'claude_1': case 'claude_2': return callAnthropic(message, model, systemPrompt, temperature, history);
    case 'qwen': return callQwen(message, model, systemPrompt, temperature, history);
    case 'dola': return callDola(message, model, systemPrompt, temperature, history);
    case 'aistudio': return callGemini(message, model || 'gemini-3.7-flash', systemPrompt, temperature, history);
    default: throw new Error(`AI Provider "${provider}" belum dikonfigurasi.`);
  }
}
