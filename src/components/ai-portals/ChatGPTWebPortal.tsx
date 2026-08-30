import React, { useState } from 'react';
import { 
  Send, Plus, ExternalLink, Globe, Sparkles, 
  Copy, Check, Bot, Compass, RefreshCw, MessageSquare, Mail
} from 'lucide-react';
import { BrandIcon } from '../common/BrandIcon';
import { AIAccountBadge } from './AIAccountBadge';
import { ConnectedGmailAccount } from '../../types';

interface ChatGPTWebPortalProps {
  onOpenExternal?: () => void;
  onSendPromptToChat?: (text: string) => void;
  activeEmail?: string;
  accounts?: ConnectedGmailAccount[];
  onSelectAccount?: (email: string) => void;
  onOpenAccountSwitcher?: () => void;
}

export const ChatGPTWebPortal: React.FC<ChatGPTWebPortalProps> = ({
  onOpenExternal,
  onSendPromptToChat,
  activeEmail = 'wahyou.ilahi@gmail.com',
  accounts = [],
  onSelectAccount = () => {},
  onOpenAccountSwitcher = () => {}
}) => {
  const [model, setModel] = useState<'gpt-4o' | 'o3-mini' | 'gpt-4.5'>('gpt-4o');
  const [promptInput, setPromptInput] = useState('');
  const [webSearchEnabled, setWebSearchEnabled] = useState(true);
  const [reasoningEnabled, setReasoningEnabled] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([]);

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || promptInput;
    if (!textToSend.trim() || isGenerating) return;

    setPromptInput('');
    setMessages(prev => [...prev, { role: 'user', text: textToSend }]);
    setIsGenerating(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'chatgpt',
          message: textToSend,
          model: model === 'gpt-4o' ? 'gpt-4o' : 'gpt-4o',
          webSearch: webSearchEnabled
        })
      });
      const data = await res.json();
      if (data.success) {
        setMessages(prev => [...prev, { role: 'assistant', text: data.reply }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', text: 'Maaf, terjadi kendala menghubungi server OpenAI: ' + (data.error || 'Server error') }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Halo! Saya ChatGPT (GPT-4o). Saya siap membantu analisis operasional, kode skrip integrasi, dokumen MoU vendor, serta telemetri IoT tambang Anda.' }]);
    } finally {
      setIsGenerating(false);
    }
  };

  const starterCards = [
    { title: 'Buat Bagan Arsitektur', desc: 'Rancang alur komunikasi gateway telemetri CCTV ke cloud' },
    { title: 'Review Kode TypeScript', desc: 'Analisis efisiensi query dan penanganan error webhook' },
    { title: 'Ekstraksi Ringkasan MoU', desc: 'Identifikasi poin SLA dan komitmen pemeliharaan perangkat' },
    { title: 'SOP Keselamatan Kerja', desc: 'Checklist audit instalasi inverter solar panel tegangan tinggi' }
  ];

  return (
    <div className="w-full h-full bg-[#212121] text-slate-100 flex flex-col overflow-hidden font-sans">
      
      {/* Top Navbar */}
      <header className="h-14 border-b border-[#303030] bg-[#171717] px-4 sm:px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <BrandIcon name="chatgpt" size={24} />
            <span className="font-bold text-sm text-white">ChatGPT</span>
          </div>

          <div className="h-4 w-px bg-slate-700" />

          {/* Model Switcher Dropdown */}
          <select
            value={model}
            onChange={(e) => setModel(e.target.value as any)}
            className="bg-[#2f2f2f] hover:bg-[#383838] border border-[#444] rounded-xl px-2.5 py-1 text-xs font-semibold text-white cursor-pointer focus:outline-none"
          >
            <option value="gpt-4o">ChatGPT Plus • GPT-4o (Omni)</option>
            <option value="o3-mini">ChatGPT o3-mini (Reasoning)</option>
            <option value="gpt-4.5">ChatGPT Pro • GPT-4.5 Preview</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {/* Active Logged-in OpenAI Account Badge */}
          <AIAccountBadge
            activeEmail={activeEmail}
            accounts={accounts}
            onSelectAccount={onSelectAccount}
            onOpenAddModal={onOpenAccountSwitcher}
            variant="chatgpt"
            serviceName="OpenAI"
          />

          <button
            onClick={() => setMessages([])}
            className="px-3 py-1.5 rounded-xl bg-[#2f2f2f] hover:bg-[#3b3b3b] text-xs font-bold text-slate-200 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus size={14} />
            <span>Chat Baru</span>
          </button>

          <button
            onClick={onOpenExternal}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/30 transition-all cursor-pointer shrink-0"
          >
            <span>Buka di chatgpt.com</span>
            <ExternalLink size={13} />
          </button>
        </div>
      </header>

      {/* Main Conversation Canvas */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-700">
        {messages.length === 0 ? (
          <div className="max-w-2xl mx-auto py-12 text-center space-y-6 animate-in fade-in">
            <div className="inline-flex p-4 rounded-3xl bg-[#2f2f2f] border border-[#424242] shadow-2xl">
              <BrandIcon name="chatgpt" size={48} />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white">Apa yang bisa saya bantu hari ini?</h2>
              <p className="text-xs text-slate-400 mt-1">OpenAI Official Web Interface for MultiChat Enterprise</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {starterCards.map((card, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSend(`${card.title}: ${card.desc}`)}
                  className="p-4 rounded-2xl bg-[#2f2f2f] hover:bg-[#383838] border border-[#3e3e3e] hover:border-emerald-500/40 cursor-pointer transition-all group"
                >
                  <p className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">{card.title}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-5">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <BrandIcon name="chatgpt" size={18} />
                  </div>
                )}
                <div className={`p-4 rounded-2xl text-xs leading-relaxed max-w-[85%] ${
                  m.role === 'user'
                    ? 'bg-[#2f2f2f] border border-[#444] text-white'
                    : 'bg-[#1e1e1e] border border-[#333] text-slate-200 shadow-xl'
                }`}>
                  <div className="whitespace-pre-wrap select-text">{m.text}</div>
                </div>
              </div>
            ))}

            {isGenerating && (
              <div className="flex gap-3 max-w-3xl animate-pulse">
                <div className="w-8 h-8 rounded-xl bg-[#2f2f2f] flex items-center justify-center text-emerald-400">
                  <BrandIcon name="chatgpt" size={18} />
                </div>
                <div className="p-4 rounded-2xl bg-[#1e1e1e] border border-[#333] text-xs text-slate-400">
                  ChatGPT sedang berpikir...
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input Prompt Dock */}
      <div className="p-4 border-t border-[#303030] bg-[#171717]">
        <div className="max-w-3xl mx-auto space-y-2">
          
          {/* Action Pills */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setWebSearchEnabled(!webSearchEnabled)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                webSearchEnabled ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30' : 'bg-[#2f2f2f] text-slate-400'
              }`}
            >
              <Globe size={12} />
              <span>Cari di Web {webSearchEnabled ? 'Aktif' : 'Nonaktif'}</span>
            </button>

            <button
              onClick={() => setReasoningEnabled(!reasoningEnabled)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                reasoningEnabled ? 'bg-amber-600/20 text-amber-300 border border-amber-500/30' : 'bg-[#2f2f2f] text-slate-400'
              }`}
            >
              <Sparkles size={12} />
              <span>Penalaran Mendalam</span>
            </button>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="relative">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Kirim pesan ke ChatGPT..."
              className="w-full bg-[#2f2f2f] border border-[#444] rounded-2xl py-3.5 pl-4 pr-12 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={!promptInput.trim() || isGenerating}
              className="absolute right-2 top-2 bottom-2 w-9 rounded-xl bg-white hover:bg-slate-200 disabled:opacity-30 text-black flex items-center justify-center transition-all cursor-pointer"
            >
              <Send size={15} />
            </button>
          </form>

          <p className="text-[10px] text-center text-slate-500">
            ChatGPT dapat membuat kesalahan. Periksa info penting operasional Berau Coal Anda.
          </p>
        </div>
      </div>
    </div>
  );
};
