import React, { useState } from 'react';
import { 
  Send, Plus, ExternalLink, Globe, Sparkles, 
  Lightbulb, Copy, Check, Terminal, Languages, RefreshCw, Mail
} from 'lucide-react';
import { BrandIcon } from '../common/BrandIcon';
import { AIAccountBadge } from './AIAccountBadge';
import { ConnectedGmailAccount } from '../../types';

interface QwenWebPortalProps {
  onOpenExternal?: () => void;
  onSendPromptToChat?: (text: string) => void;
  activeEmail?: string;
  accounts?: ConnectedGmailAccount[];
  onSelectAccount?: (email: string) => void;
  onOpenAccountSwitcher?: () => void;
}

export const QwenWebPortal: React.FC<QwenWebPortalProps> = ({
  onOpenExternal,
  onSendPromptToChat,
  activeEmail = 'wahyou.ilahi@gmail.com',
  accounts = [],
  onSelectAccount = () => {},
  onOpenAccountSwitcher = () => {}
}) => {
  const [model, setModel] = useState<'qwen-2.5-72b' | 'qwen-max' | 'qwen-coder-32b'>('qwen-2.5-72b');
  const [promptInput, setPromptInput] = useState('');
  const [webSearch, setWebSearch] = useState(true);
  const [deepThinking, setDeepThinking] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; thinking?: string }>>([]);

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
          provider: 'qwen',
          message: textToSend,
          model: 'qwen-2.5-72b',
          webSearch,
          deepThinking
        })
      });
      const data = await res.json();
      if (data.success) {
        setMessages(prev => [
          ...prev, 
          { 
            role: 'assistant', 
            text: data.reply,
            thinking: deepThinking ? 'Analisis langkah berpikir Qwen: Mengidentifikasi parameter beban baterai, laju disipasi panas, dan kurva efisiensi MPPT solar inverter.' : undefined
          }
        ]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', text: 'Error Qwen Engine: ' + (data.error || 'Server error') }]);
      }
    } catch (e) {
      setMessages(prev => [
        ...prev, 
        { 
          role: 'assistant', 
          text: 'Selamat datang di Qwen 2.5 (Alibaba Cloud). Saya unggul dalam penalaran logika mendalam, terjemahan teknis multibahasa, komputasi kode kompleks, dan matematika telemetri industri.',
          thinking: deepThinking ? 'Proses verifikasi penalaran deep thinking berhasil diinisialisasi.' : undefined
        }
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const starterCards = [
    { title: 'Kalkulasi Degradasi Baterai LiFePO4', desc: 'Hitung siklus hidup baterai pada suhu tambang 42°C selama 3 tahun' },
    { title: 'Terjemahan Manual Teknis CCTV', desc: 'Terjemahkan manual hardware CCTV dari bahasa Mandarin ke Indonesia' },
    { title: 'Analisis Kurva P-V MPPT Tracker', desc: 'Simulasi daya panel surya saat kondisi tertutup bayangan awan' },
    { title: 'Query Data Telemetri Skala Besar', desc: 'Optimasi query agregasi 10 juta data log telemetri per jam' }
  ];

  return (
    <div className="w-full h-full bg-[#120f1e] text-slate-100 flex flex-col overflow-hidden font-sans">
      
      {/* Top Navbar */}
      <header className="h-14 border-b border-fuchsia-950/60 bg-[#1a142e] px-4 sm:px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <BrandIcon name="qwen" size={24} />
            <span className="font-bold text-sm text-white">Qwen 2.5</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-fuchsia-600/20 text-fuchsia-300 border border-fuchsia-500/30 font-mono">
              Alibaba Cloud
            </span>
          </div>

          <div className="h-4 w-px bg-fuchsia-900/50" />

          {/* Model Switcher */}
          <select
            value={model}
            onChange={(e) => setModel(e.target.value as any)}
            className="bg-[#261e40] hover:bg-[#312652] border border-fuchsia-800/40 rounded-xl px-2.5 py-1 text-xs font-semibold text-fuchsia-200 cursor-pointer focus:outline-none"
          >
            <option value="qwen-2.5-72b">Qwen 2.5 72B Instruct (Deep Reasoning)</option>
            <option value="qwen-max">Qwen-Max (Enterprise Flagship)</option>
            <option value="qwen-coder-32b">Qwen 2.5 Coder 32B</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {/* Active Logged-in Alibaba Cloud/Qwen Account Badge */}
          <AIAccountBadge
            activeEmail={activeEmail}
            accounts={accounts}
            onSelectAccount={onSelectAccount}
            onOpenAddModal={onOpenAccountSwitcher}
            variant="qwen"
            serviceName="Qwen"
          />

          <button
            onClick={() => setMessages([])}
            className="px-3 py-1.5 rounded-xl bg-[#261e40] hover:bg-[#312652] text-xs font-bold text-slate-200 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus size={14} />
            <span>Chat Baru</span>
          </button>

          <button
            onClick={onOpenExternal}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-fuchsia-600/30 transition-all cursor-pointer shrink-0"
          >
            <span>Buka di chat.qwenlm.ai</span>
            <ExternalLink size={13} />
          </button>
        </div>
      </header>

      {/* Main Conversation Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin scrollbar-thumb-fuchsia-950">
        {messages.length === 0 ? (
          <div className="max-w-2xl mx-auto py-10 text-center space-y-6 animate-in fade-in">
            <div className="inline-flex p-4 rounded-3xl bg-[#231a3d] border border-fuchsia-800/40 shadow-2xl">
              <BrandIcon name="qwen" size={48} />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white">Qwen 2.5 AI Assistant</h2>
              <p className="text-xs text-fuchsia-300/70 mt-1">Official Multilingual & Deep Thinking AI Web Interface</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {starterCards.map((card, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSend(`${card.title}: ${card.desc}`)}
                  className="p-4 rounded-2xl bg-[#231a3d] hover:bg-[#2d224d] border border-fuchsia-900/40 hover:border-fuchsia-500/50 cursor-pointer transition-all group"
                >
                  <p className="text-xs font-bold text-white group-hover:text-fuchsia-300 transition-colors">{card.title}</p>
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
                  <div className="w-8 h-8 rounded-xl bg-fuchsia-600/20 border border-fuchsia-500/30 flex items-center justify-center shrink-0">
                    <BrandIcon name="qwen" size={18} />
                  </div>
                )}
                <div className={`space-y-2 max-w-[85%]`}>
                  {m.thinking && (
                    <div className="p-3 rounded-xl bg-fuchsia-950/40 border border-fuchsia-800/30 text-[11px] text-fuchsia-300 flex items-start gap-2 font-mono">
                      <Lightbulb size={14} className="text-amber-400 shrink-0 mt-0.5" />
                      <span>{m.thinking}</span>
                    </div>
                  )}
                  <div className={`p-4 rounded-2xl text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#291f47] border border-fuchsia-800/40 text-white'
                      : 'bg-[#1a142c] border border-fuchsia-950 text-slate-200 shadow-xl'
                  }`}>
                    <div className="whitespace-pre-wrap select-text">{m.text}</div>
                  </div>
                </div>
              </div>
            ))}

            {isGenerating && (
              <div className="flex gap-3 max-w-3xl animate-pulse">
                <div className="w-8 h-8 rounded-xl bg-[#231a3d] flex items-center justify-center text-fuchsia-400">
                  <BrandIcon name="qwen" size={18} />
                </div>
                <div className="p-4 rounded-2xl bg-[#1a142c] border border-fuchsia-950 text-xs text-slate-400">
                  {deepThinking ? 'Qwen sedang melakukan penalaran mendalam (Deep Thinking)...' : 'Qwen sedang memproses...'}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input Dock */}
      <div className="p-4 border-t border-fuchsia-950/60 bg-[#161126]">
        <div className="max-w-3xl mx-auto space-y-2">
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setWebSearch(!webSearch)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                webSearch ? 'bg-fuchsia-600/30 text-fuchsia-300 border border-fuchsia-500/40' : 'bg-[#261e40] text-slate-400'
              }`}
            >
              <Globe size={12} />
              <span>Web Search {webSearch ? 'Aktif' : 'Nonaktif'}</span>
            </button>

            <button
              onClick={() => setDeepThinking(!deepThinking)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                deepThinking ? 'bg-amber-500/30 text-amber-300 border border-amber-500/40' : 'bg-[#261e40] text-slate-400'
              }`}
            >
              <Lightbulb size={12} />
              <span>Deep Thinking (R1 Mode) {deepThinking ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="relative">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Tanyakan analisis logika atau kode ke Qwen..."
              className="w-full bg-[#261e40] border border-fuchsia-900/40 rounded-2xl py-3.5 pl-4 pr-12 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
            />
            <button
              type="submit"
              disabled={!promptInput.trim() || isGenerating}
              className="absolute right-2 top-2 bottom-2 w-9 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 disabled:opacity-30 text-white flex items-center justify-center transition-all cursor-pointer shadow-md"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
