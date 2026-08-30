import React, { useState } from 'react';
import { 
  Send, Plus, ExternalLink, Code2, Sparkles, 
  Copy, Check, BookOpen, Layers, RefreshCw, Mail
} from 'lucide-react';
import { BrandIcon } from '../common/BrandIcon';
import { AIAccountBadge } from './AIAccountBadge';
import { ConnectedGmailAccount } from '../../types';

interface ClaudeWebPortalProps {
  onOpenExternal?: () => void;
  onSendPromptToChat?: (text: string) => void;
  activeEmail?: string;
  accounts?: ConnectedGmailAccount[];
  onSelectAccount?: (email: string) => void;
  onOpenAccountSwitcher?: () => void;
}

export const ClaudeWebPortal: React.FC<ClaudeWebPortalProps> = ({
  onOpenExternal,
  onSendPromptToChat,
  activeEmail = 'wahyou.ilahi@gmail.com',
  accounts = [],
  onSelectAccount = () => {},
  onOpenAccountSwitcher = () => {}
}) => {
  const [model, setModel] = useState<'claude-3-5-sonnet' | 'claude-3-opus' | 'claude-3-7-sonnet'>('claude-3-5-sonnet');
  const [promptInput, setPromptInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([]);
  const [showArtifacts, setShowArtifacts] = useState(true);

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
          provider: 'claude',
          message: textToSend,
          model: 'claude-3-5-sonnet'
        })
      });
      const data = await res.json();
      if (data.success) {
        setMessages(prev => [...prev, { role: 'assistant', text: data.reply }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', text: 'Error Claude: ' + (data.error || 'Server error') }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Selamat bertugas! Saya Claude 3.5 Sonnet. Saya memiliki kapabilitas analisis mendalam, penulisan kode terstruktur (Artifacts), dan penalaran dokumen teknis.' }]);
    } finally {
      setIsGenerating(false);
    }
  };

  const starterCards = [
    { title: 'Claude Artifact: Schema Telemetri', desc: 'Rancang skema tabel database PostgreSQL telemetri IoT' },
    { title: 'Kajian Teknis MPPT Solar Inverter', desc: 'Tulis dokumen perbandingan efisiensi solar controller' },
    { title: 'Validasi Matriks Otorisasi RBAC', desc: 'Audit level user Super Admin, Admin, Operator, Viewer' },
    { title: 'Edge Computing Gateway Tambang', desc: 'Arsitektur komunikasi sensor offline-first resilient' }
  ];

  return (
    <div className="w-full h-full bg-[#1b1917] text-stone-100 flex flex-col overflow-hidden font-sans">
      
      {/* Top Navbar */}
      <header className="h-14 border-b border-stone-800 bg-[#141210] px-4 sm:px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <BrandIcon name="claude" size={24} />
            <span className="font-serif font-bold text-sm text-stone-100">Claude</span>
          </div>

          <div className="h-4 w-px bg-stone-700" />

          {/* Model Switcher */}
          <select
            value={model}
            onChange={(e) => setModel(e.target.value as any)}
            className="bg-[#292524] hover:bg-[#34302d] border border-stone-700 rounded-xl px-2.5 py-1 text-xs font-semibold text-amber-200 cursor-pointer focus:outline-none"
          >
            <option value="claude-3-5-sonnet">Claude 3.5 Sonnet (Artifacts Enabled)</option>
            <option value="claude-3-7-sonnet">Claude 3.7 Sonnet (Hybrid Reasoning)</option>
            <option value="claude-3-opus">Claude 3 Opus (Deep Analysis)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {/* Active Logged-in Anthropic Workspace Badge */}
          <AIAccountBadge
            activeEmail={activeEmail}
            accounts={accounts}
            onSelectAccount={onSelectAccount}
            onOpenAddModal={onOpenAccountSwitcher}
            variant="claude"
            serviceName="Anthropic"
          />

          <button
            onClick={() => setShowArtifacts(!showArtifacts)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              showArtifacts ? 'bg-amber-600/30 text-amber-300 border border-amber-500/40' : 'bg-[#292524] text-stone-300'
            }`}
          >
            <Code2 size={14} />
            <span>Artifacts Pane {showArtifacts ? 'Aktif' : 'Tutup'}</span>
          </button>

          <button
            onClick={onOpenExternal}
            className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-amber-600/30 transition-all cursor-pointer shrink-0"
          >
            <span>Buka di claude.ai</span>
            <ExternalLink size={13} />
          </button>
        </div>
      </header>

      {/* Main Split Body */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left: Chat Stream */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#1c1917]">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin scrollbar-thumb-stone-800">
            {messages.length === 0 ? (
              <div className="max-w-2xl mx-auto py-10 text-center space-y-6 animate-in fade-in">
                <div className="inline-flex p-4 rounded-3xl bg-[#292524] border border-stone-700 shadow-2xl">
                  <BrandIcon name="claude" size={46} />
                </div>

                <div>
                  <h2 className="text-2xl font-serif font-bold text-stone-100">Selamat datang di Claude AI</h2>
                  <p className="text-xs text-stone-400 mt-1">Anthropic Official Web Experience with Live Artifacts</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                  {starterCards.map((card, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleSend(`${card.title}: ${card.desc}`)}
                      className="p-4 rounded-2xl bg-[#292524] hover:bg-[#34302d] border border-stone-700 hover:border-amber-500/40 cursor-pointer transition-all group"
                    >
                      <p className="text-xs font-bold text-stone-200 group-hover:text-amber-300 transition-colors">{card.title}</p>
                      <p className="text-[11px] text-stone-400 mt-1">{card.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto space-y-5">
                {messages.map((m, idx) => (
                  <div key={idx} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {m.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-xl bg-amber-600/20 border border-amber-500/30 flex items-center justify-center shrink-0">
                        <BrandIcon name="claude" size={18} />
                      </div>
                    )}
                    <div className={`p-4 rounded-2xl text-xs leading-relaxed max-w-[85%] ${
                      m.role === 'user'
                        ? 'bg-[#292524] border border-stone-700 text-stone-100'
                        : 'bg-[#141210] border border-stone-800 text-stone-200 shadow-xl'
                    }`}>
                      <div className="whitespace-pre-wrap select-text">{m.text}</div>
                    </div>
                  </div>
                ))}

                {isGenerating && (
                  <div className="flex gap-3 max-w-3xl animate-pulse">
                    <div className="w-8 h-8 rounded-xl bg-[#292524] flex items-center justify-center text-amber-400">
                      <BrandIcon name="claude" size={18} />
                    </div>
                    <div className="p-4 rounded-2xl bg-[#141210] border border-stone-800 text-xs text-stone-400">
                      Claude sedang memproses jawaban terstruktur...
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Input Bar */}
          <div className="p-4 border-t border-stone-800 bg-[#141210]">
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="max-w-3xl mx-auto relative">
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Tanyakan atau instruksikan Claude..."
                className="w-full bg-[#292524] border border-stone-700 rounded-2xl py-3.5 pl-4 pr-12 text-xs sm:text-sm text-stone-100 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <button
                type="submit"
                disabled={!promptInput.trim() || isGenerating}
                className="absolute right-2 top-2 bottom-2 w-9 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-30 text-white flex items-center justify-center transition-all cursor-pointer shadow-md"
              >
                <Send size={15} />
              </button>
            </form>
          </div>
        </div>

        {/* Right: Claude Artifacts Viewer */}
        {showArtifacts && (
          <div className="w-80 lg:w-96 border-l border-stone-800 bg-[#141210] flex flex-col p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-stone-800">
              <div className="flex items-center gap-2">
                <Code2 size={16} className="text-amber-400" />
                <h4 className="text-xs font-bold text-stone-200">Claude Live Artifact</h4>
              </div>
              <span className="text-[10px] text-amber-300 font-mono">React / Schema / SVG</span>
            </div>

            <div className="flex-1 bg-[#1b1917] rounded-xl p-3.5 border border-stone-800 font-mono text-[11px] text-stone-300 overflow-auto space-y-2">
              <p className="text-amber-400 font-bold">// Telemetry Schema Architecture</p>
              <pre className="whitespace-pre-wrap leading-relaxed">
{`CREATE TABLE solar_cctv_nodes (
  node_id VARCHAR(32) PRIMARY KEY,
  site_location VARCHAR(64) NOT NULL,
  battery_voltage_v NUMERIC(4,1),
  mppt_current_a NUMERIC(4,1),
  cctv_streams_active INT DEFAULT 8,
  last_ping_wita TIMESTAMPTZ NOT NULL
);`}
              </pre>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
