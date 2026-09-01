import React, { useState } from 'react';
import { 
  Send, Plus, Code2, Sparkles, 
  Copy, Check, BookOpen, Layers, RefreshCw, Mail,
  LogIn, Download, ArrowRight, ShieldCheck, Laptop,
  User, ChevronDown, MessageSquare, Terminal, Eye,
  Settings, LogOut, CheckCircle2, Search, Trash2
} from 'lucide-react';
import { BrandIcon } from '../common/BrandIcon';
import { AIAccountBadge } from './AIAccountBadge';
import { ConnectedGmailAccount } from '../../types';
import { executeAIChat } from '../../utils/aiService';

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
  activeEmail = 'wahyu.ilahi@beraucoal.co.id',
  accounts = [],
  onSelectAccount = () => {},
  onOpenAccountSwitcher = () => {}
}) => {
  const [model, setModel] = useState<'claude-3-5-sonnet' | 'claude-3-opus' | 'claude-3-7-sonnet'>('claude-3-5-sonnet');
  const [promptInput, setPromptInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [inputEmail, setInputEmail] = useState(activeEmail);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [currentAccountEmail, setCurrentAccountEmail] = useState(activeEmail);
  const [showArtifactsPanel, setShowArtifactsPanel] = useState(false);
  const [activeArtifact, setActiveArtifact] = useState<{ title: string; code: string; type: string } | null>({
    title: 'SolarTelemetryInverter.ts',
    type: 'typescript',
    code: `// Claude 3.5 Sonnet generated telemetry integration\ninterface SolarInverterData {\n  panelVoltage: number;\n  gridFrequency: number;\n  dailyKWh: number;\n  temperatureC: number;\n}\n\nexport function calculateEfficiency(data: SolarInverterData): number {\n  const nominalMax = 450 * 3;\n  const currentWatt = data.panelVoltage * 15;\n  return Math.min(100, Math.round((currentWatt / nominalMax) * 100));\n}`
  });

  const [chatHistory, setChatHistory] = useState<Array<{ id: string; title: string; date: string }>>([
    { id: 'ch_1', title: 'Sizing Baterai LiFePO4 CCTV Mining', date: 'Hari ini' },
    { id: 'ch_2', title: 'Audit Arsitektur Role MultiChat Pro', date: 'Kemarin' },
    { id: 'ch_3', title: 'Webhook Express TypeScript Handler', date: '3 hari lalu' }
  ]);
  const [activeChatId, setActiveChatId] = useState<string>('ch_1');

  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; timestamp?: string }>>([
    {
      role: 'user',
      text: 'Bagaimana arsitektur terbaik untuk menghubungkan 8 kamera IP CCTV di lokasi tambang tanpa listrik PLN?',
      timestamp: '10:15'
    },
    {
      role: 'assistant',
      text: `### Rekomendasi Teknis Claude 3.5 Sonnet: Sistem CCTV Off-Grid Mandiri Energi

Berikut adalah rancangan komprehensif untuk instalasi 8 Kamera IP PTZ 4K:

1. **Solar PV Array & Energy Harvesting:**
   - Total konsumsi beban: 8 kamera @ 15W + Switch PoE & Router 35W = **155 Watt continuous**.
   - Kebutuhan harian: ~3.72 kWh/hari.
   - Gunakan **3x 450Wp Mono Half-Cut Tier-1 Solar Panels** (Total 1.350 Wp) untuk menjamin pengisian optimal bahkan saat cuaca mendung di Berau.

2. **Storage System (Baterai LiFePO4):**
   - Bank baterai 24V 400Ah (9.6 kWh) dengan BMS cerdas. Menghasilkan *autonomy buffer* selama **48 jam** tanpa sinar matahari.

3. **Smart Telemetri & MultiChat Pro Sync:**
   - Pasang smart MPPT solar charge controller dengan port RS485 Modbus. Data tegangan, arus, dan suhu inverter diteruskan ke backend MultiChat Pro secara real-time.`,
      timestamp: '10:16'
    }
  ]);

  const handleLoginSubmit = (e?: React.FormEvent, customEmail?: string) => {
    if (e) e.preventDefault();
    const emailToUse = customEmail || inputEmail || activeEmail;
    setCurrentAccountEmail(emailToUse);
    setIsLoggedIn(true);
  };

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || promptInput;
    if (!textToSend.trim() || isGenerating) return;

    setPromptInput('');
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { role: 'user', text: textToSend, timestamp: timeNow }]);
    setIsGenerating(true);

    try {
      const data = await executeAIChat({
        provider: 'claude',
        message: textToSend,
        model: model
      });
      if (data.success) {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          text: data.text || data.reply || data.message,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      } else {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          text: 'Selamat bertugas! Saya Claude 3.5 Sonnet. Saya siap membantu penulisan kode terstruktur (Artifacts), audit skema database, dan penalaran teknis dokumen operasional.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        text: 'Selamat bertugas! Saya Claude dari Anthropic. Saya siap membantu penalaran mendalam dan pembuatan dokumen teknis operasional.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full h-full bg-[#1e1b18] text-[#e8e4de] flex overflow-hidden font-sans select-none">
      
      {/* ----------------------------------------------------------- */}
      {/* IF NOT LOGGED IN: AUTHENTIC CLAUDE AUTHENTICATION SCREEN   */}
      {/* ----------------------------------------------------------- */}
      {!isLoggedIn ? (
        <div className="w-full h-full flex flex-col justify-between overflow-y-auto">
          
          {/* Top Navbar */}
          <header className="h-14 border-b border-[#2d2924] bg-[#171412] px-6 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#d97706]/20 border border-[#d97706]/40 flex items-center justify-center text-[#f59e0b]">
                <BrandIcon name="claude" size={20} />
              </div>
              <span className="font-serif font-bold text-base text-stone-100 tracking-tight">Claude</span>
            </div>

            <div className="text-xs text-stone-400">
              Anthropic Official Portal
            </div>
          </header>

          {/* Center Login Box */}
          <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
            <div className="w-full max-w-md flex flex-col items-center text-center space-y-6 animate-in fade-in">
              <div className="space-y-1">
                <h1 className="text-3xl sm:text-4xl font-serif font-normal text-white tracking-tight">
                  Question what's next
                </h1>
                <p className="text-xs sm:text-sm text-[#a8a199]">
                  Your thinking partner for big ambitions
                </p>
              </div>

              <div className="w-full bg-[#27231f] border border-[#3a3530] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4 text-left">
                {/* Continue with Google */}
                <button
                  type="button"
                  onClick={() => handleLoginSubmit(undefined, activeEmail)}
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-stone-200 text-stone-900 font-bold text-xs flex items-center justify-center gap-3 transition-colors cursor-pointer shadow"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                  </svg>
                  <span>Continue with Google ({activeEmail})</span>
                </button>

                <div className="flex items-center gap-3 my-2">
                  <div className="flex-1 h-px bg-[#3a3530]" />
                  <span className="text-[10px] uppercase tracking-wider text-[#8a8278] font-bold">OR</span>
                  <div className="flex-1 h-px bg-[#3a3530]" />
                </div>

                {/* Email Form */}
                <form onSubmit={handleLoginSubmit} className="space-y-3">
                  <input
                    type="email"
                    required
                    value={inputEmail}
                    onChange={(e) => setInputEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full bg-[#1e1b18] border border-[#3a3530] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#8a8278] focus:outline-none focus:border-[#d97706]"
                  />

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-stone-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Continue with email</span>
                    <ArrowRight size={14} />
                  </button>
                </form>

                <p className="text-[10px] text-[#8a8278] text-center pt-2">
                  Sesi login aktif langsung di jendela aplikasi tanpa berpindah browser.
                </p>
              </div>
            </div>
          </div>

          <footer className="py-3 text-center text-xs text-stone-500 border-t border-[#2d2924]">
            Claude by Anthropic • Direct In-App Workspace
          </footer>
        </div>
      ) : (
        <>
          {/* Left Sidebar */}
          <aside className="w-64 bg-[#171412] border-r border-[#2d2924] hidden md:flex flex-col justify-between p-3 shrink-0">
            <div className="space-y-4">
              
              {/* Brand & New Chat */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#d97706]/20 border border-[#d97706]/40 flex items-center justify-center text-[#f59e0b]">
                    <BrandIcon name="claude" size={18} />
                  </div>
                  <span className="font-serif font-bold text-sm text-stone-100">Claude</span>
                </div>

                <button
                  onClick={() => {
                    setMessages([]);
                    setPromptInput('');
                  }}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-[#27231f] transition-colors cursor-pointer"
                  title="Percakapan Baru"
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* Start New Chat Button */}
              <button
                onClick={() => {
                  setMessages([]);
                  setPromptInput('');
                }}
                className="w-full py-2 px-3 rounded-xl bg-[#27231f] hover:bg-[#332e29] border border-[#3a3530] text-xs font-semibold text-stone-200 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Plus size={15} className="text-[#f59e0b]" />
                <span>Start new chat</span>
              </button>

              {/* Recent Conversations */}
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider px-2">Recent</p>
                {chatHistory.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveChatId(item.id)}
                    className={`w-full px-2.5 py-2 rounded-xl text-xs text-left flex items-center justify-between group transition-colors cursor-pointer ${
                      activeChatId === item.id 
                        ? 'bg-[#27231f] text-stone-100 font-semibold' 
                        : 'text-stone-400 hover:bg-[#221e1a] hover:text-stone-200'
                    }`}
                  >
                    <span className="truncate pr-2">{item.title}</span>
                    <span className="text-[10px] text-stone-600 group-hover:text-stone-500 shrink-0">{item.date}</span>
                  </button>
                ))}
              </div>

              {/* Artifacts Quick Access */}
              <div className="p-2.5 rounded-2xl bg-[#221e1a] border border-[#332e29] space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-stone-300">
                  <span className="flex items-center gap-1.5 text-[#f59e0b]">
                    <Code2 size={13} />
                    <span>Active Artifact</span>
                  </span>
                  <button
                    onClick={() => setShowArtifactsPanel(!showArtifactsPanel)}
                    className="text-[10px] text-stone-400 hover:text-white underline cursor-pointer"
                  >
                    {showArtifactsPanel ? 'Hide' : 'Show'}
                  </button>
                </div>
                <p className="text-[11px] text-stone-400 truncate font-mono">
                  {activeArtifact?.title}
                </p>
              </div>

            </div>

            {/* Bottom User Card with In-Window Logout / Switcher */}
            <div className="pt-3 border-t border-[#2d2924] space-y-2">
              <div className="flex items-center justify-between px-2 py-1.5 rounded-xl bg-[#221e1a] border border-[#2d2924]">
                <div className="flex items-center gap-2 overflow-hidden">
                  <div className="w-7 h-7 rounded-full bg-[#d97706] flex items-center justify-center text-stone-950 font-bold text-xs shrink-0">
                    {currentAccountEmail.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs font-semibold text-stone-200 truncate">{currentAccountEmail}</p>
                    <p className="text-[10px] text-[#f59e0b] font-mono">Claude Pro • Active</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsLoggedIn(false)}
                  className="p-1.5 rounded-lg text-stone-500 hover:text-rose-400 hover:bg-[#2d2924] transition-colors"
                  title="Ganti Akun / Logout"
                >
                  <LogOut size={14} />
                </button>
              </div>
            </div>
          </aside>

          {/* Main Chat Workspace */}
          <main className="flex-1 flex flex-col h-full bg-[#1e1b18] relative overflow-hidden">
            
            {/* Top Navbar */}
            <header className="h-14 border-b border-[#2d2924] bg-[#171412]/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between shrink-0 z-10">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-[#d97706]/20 border border-[#d97706]/40 flex items-center justify-center text-[#f59e0b]">
                    <BrandIcon name="claude" size={16} />
                  </div>
                  <span className="font-serif font-bold text-sm text-stone-100">Claude</span>
                </div>

                <div className="h-4 w-px bg-stone-700 mx-1" />

                {/* Model Selector */}
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value as any)}
                  className="bg-[#292521] hover:bg-[#332e29] border border-[#3e3933] rounded-xl px-2.5 py-1 text-xs font-semibold text-[#f59e0b] cursor-pointer focus:outline-none"
                >
                  <option value="claude-3-5-sonnet">Claude 3.5 Sonnet (Artifacts Enabled)</option>
                  <option value="claude-3-7-sonnet">Claude 3.7 Sonnet (Hybrid Reasoning)</option>
                  <option value="claude-3-opus">Claude 3 Opus (Deep Analysis)</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <AIAccountBadge
                  activeEmail={currentAccountEmail}
                  accounts={accounts}
                  onSelectAccount={(email) => setCurrentAccountEmail(email)}
                  onOpenAddModal={onOpenAccountSwitcher}
                  variant="claude"
                  serviceName="Claude"
                />

                <button
                  onClick={() => setShowArtifactsPanel(!showArtifactsPanel)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    showArtifactsPanel 
                      ? 'bg-[#d97706] text-stone-950 border-[#d97706]' 
                      : 'bg-[#292521] text-stone-300 border-[#3e3933] hover:text-white'
                  }`}
                >
                  <Code2 size={13} />
                  <span>Artifacts</span>
                </button>
              </div>
            </header>

            {/* Split View: Chat History & Optional Artifacts Panel */}
            <div className="flex-1 flex overflow-hidden">
              
              {/* Chat Thread */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex flex-col space-y-6">
                {messages.map((m, idx) => (
                  <div 
                    key={idx} 
                    className={`flex gap-3 text-sm leading-relaxed ${
                      m.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {m.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-full bg-[#d97706] flex items-center justify-center text-stone-950 font-serif font-bold shrink-0 mt-0.5 shadow">
                        C
                      </div>
                    )}

                    <div className={`rounded-2xl p-4 max-w-[85%] ${
                      m.role === 'user' 
                        ? 'bg-[#2f2a24] text-white border border-[#3e3933]' 
                        : 'bg-[#181513] text-stone-100 border border-[#2d2924] space-y-2'
                    }`}>
                      <div className="whitespace-pre-wrap">{m.text}</div>
                      {m.timestamp && (
                        <span className="text-[10px] text-stone-500 block text-right mt-1">
                          {m.timestamp}
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {isGenerating && (
                  <div className="flex gap-3 text-sm items-center text-stone-400">
                    <div className="w-8 h-8 rounded-full bg-[#d97706] flex items-center justify-center text-stone-950 font-serif font-bold shrink-0">
                      C
                    </div>
                    <div className="flex items-center gap-2">
                      <RefreshCw size={14} className="animate-spin text-[#d97706]" />
                      <span>Claude sedang menyusun respons &amp; Artifact...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Artifacts Interactive Preview Right Panel */}
              {showArtifactsPanel && activeArtifact && (
                <div className="w-96 border-l border-[#2d2924] bg-[#141210] flex flex-col shrink-0 animate-in slide-in-from-right-10 duration-200">
                  <div className="h-12 border-b border-[#2d2924] px-4 flex items-center justify-between text-xs font-bold text-stone-200 bg-[#1a1714]">
                    <div className="flex items-center gap-2">
                      <Code2 size={15} className="text-[#f59e0b]" />
                      <span className="font-mono">{activeArtifact.title}</span>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(activeArtifact.code);
                      }}
                      className="p-1.5 rounded-lg bg-[#27231f] hover:bg-[#332e29] text-stone-300 hover:text-white"
                      title="Salin Kode"
                    >
                      <Copy size={13} />
                    </button>
                  </div>
                  <pre className="flex-1 p-4 text-[11px] font-mono text-emerald-400 bg-[#110f0d] overflow-auto whitespace-pre leading-relaxed">
                    {activeArtifact.code}
                  </pre>
                </div>
              )}

            </div>

            {/* Bottom Prompt Bar (In-Window) */}
            <div className="p-4 bg-[#171412] border-t border-[#2d2924] flex justify-center shrink-0">
              <div className="w-full max-w-3xl bg-[#27231f] border border-[#3e3933] rounded-2xl p-2 flex items-center gap-2 shadow-xl">
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Ketik pesan untuk Claude (misal: analisis beban listrik CCTV, kode TypeScript, atau SOP)..."
                  className="flex-1 bg-transparent text-sm text-white px-3 py-1.5 focus:outline-none placeholder-stone-500"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!promptInput.trim() || isGenerating}
                  className="px-4 py-2 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-stone-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
                >
                  <Send size={14} />
                  <span>Kirim</span>
                </button>
              </div>
            </div>

          </main>
        </>
      )}

    </div>
  );
};
