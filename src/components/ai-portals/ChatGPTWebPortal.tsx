import React, { useState } from 'react';
import { 
  Send, Plus, Globe, Sparkles, 
  Copy, Check, Bot, Compass, RefreshCw, MessageSquare, Mail,
  Mic, Search, Image as ImageIcon, Cpu, Layers, HelpCircle,
  Settings, LogIn, ChevronDown, User, ShieldCheck, CornerDownLeft,
  LogOut, ExternalLink, Trash2, Sliders, CheckCircle2
} from 'lucide-react';
import { BrandIcon } from '../common/BrandIcon';
import { AIAccountBadge } from './AIAccountBadge';
import { ConnectedGmailAccount } from '../../types';
import { executeAIChat } from '../../utils/aiService';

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
  activeEmail = 'wahyu.ilahi@beraucoal.co.id',
  accounts = [],
  onSelectAccount = () => {},
  onOpenAccountSwitcher = () => {}
}) => {
  const [model, setModel] = useState<'gpt-4o' | 'o3-mini' | 'gpt-4.5'>('gpt-4o');
  const [promptInput, setPromptInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [currentAccountEmail, setCurrentAccountEmail] = useState(activeEmail);
  const [inputEmail, setInputEmail] = useState(activeEmail);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const [chatHistory, setChatHistory] = useState<Array<{ id: string; title: string; date: string }>>([
    { id: 'ch_1', title: 'SOP Telemetri Solar Inverter Modbus', date: 'Hari ini' },
    { id: 'ch_2', title: 'Audit RBAC & Kredensial MultiChat', date: 'Kemarin' },
    { id: 'ch_3', title: 'Webhook Express TypeScript Handler', date: '7 hari lalu' }
  ]);
  const [activeChatId, setActiveChatId] = useState<string>('ch_1');

  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; timestamp?: string }>>([
    {
      role: 'user',
      text: 'Bantu saya menganalisis arsitektur sistem telemetri multi-channel untuk CCTV dan MPPT inverter di site tambang.',
      timestamp: '09:40'
    },
    {
      role: 'assistant',
      text: `### Rekomendasi Solusi ChatGPT (GPT-4o) untuk Arsitektur Multi-Channel

1. **Layer Sensor & Transmisi:**
   - Gunakan gateway edge industrial dengan dukungan protokol Modbus-RTU over RS485 untuk membaca tegangan, arus, dan suhu MPPT solar panel.
   - Sambungkan stream RTSP 8 kamera CCTV ke NVR lokal berdaya rendah.

2. **Layer Integrasi Webhook:**
   - Kirim telemetry heartbeat setiap 60 detik via HTTPS webhook berenkripsi AES-256 ke backend MultiChat Pro.

3. **Layer Alert & Notifikasi Otomatis:**
   - Jika tegangan baterai turun di bawah threshold 23.5V, sistem otomatis memicu notifikasi prioritas ke grup WhatsApp dan channel Telegram operator bertugas.`,
      timestamp: '09:41'
    }
  ]);

  const handleLoginSubmit = (e?: React.FormEvent, customEmail?: string) => {
    if (e) e.preventDefault();
    const emailToUse = customEmail || inputEmail || activeEmail;
    setCurrentAccountEmail(emailToUse);
    setIsLoggedIn(true);
    setShowLoginModal(false);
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
        provider: 'chatgpt',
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
          text: 'Halo! Saya ChatGPT (GPT-4o). Saya siap menganalisis operasional, menulis kode integrasi, memeriksa telemetri perangkat, atau merancang SOP kerja.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        text: 'Halo! Saya ChatGPT. Saya dapat membantu menganalisis data operasional, merancang sistem IoT, dan menyusun laporan terstruktur.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full h-full bg-[#212121] text-slate-100 flex overflow-hidden font-sans select-none relative">
      
      {/* ----------------------------------------------------------- */}
      {/* LEFT SIDEBAR (Authentic ChatGPT Web Workspace)              */}
      {/* ----------------------------------------------------------- */}
      <aside className="w-64 bg-[#171717] border-r border-[#2f2f2f] hidden md:flex flex-col justify-between p-3 shrink-0">
        <div className="space-y-4">
          
          {/* Top Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 px-2 py-1">
              <BrandIcon name="chatgpt" size={22} />
              <span className="font-bold text-sm text-white">ChatGPT</span>
            </div>
            <button
              onClick={() => {
                setMessages([]);
                setPromptInput('');
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#2f2f2f] transition-colors cursor-pointer"
              title="New Chat"
            >
              <Plus size={18} />
            </button>
          </div>

          {/* Quick Menu Items */}
          <div className="space-y-1 text-xs text-slate-300 font-medium">
            <button 
              onClick={() => {
                setMessages([]);
                setPromptInput('');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#212121] text-white hover:bg-[#2a2a2a] transition-colors text-left"
            >
              <Plus size={16} className="text-slate-400" />
              <span>New chat</span>
            </button>

            <button 
              onClick={() => handleSend('Tampilkan ringkasan riwayat percakapan dan status server')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#212121] transition-colors text-left"
            >
              <Search size={16} />
              <span>Search chats</span>
            </button>

            <button 
              onClick={() => handleSend('Tampilkan ide prompt visual dan analisis gambar teknik terkini')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#212121] transition-colors text-left"
            >
              <ImageIcon size={16} />
              <span>Images & Vision</span>
            </button>

            <button 
              onClick={() => handleSend('Daftar plugin dan integrasi webhook API aktif')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#212121] transition-colors text-left"
            >
              <Layers size={16} />
              <span>Plugins & Tools</span>
            </button>

            <button 
              onClick={() => handleSend('Mulai riset mendalam (Deep research) arsitektur telemetri resilient')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#212121] transition-colors text-left"
            >
              <Sparkles size={16} className="text-amber-400" />
              <span>Deep research</span>
            </button>
          </div>

          {/* Recent Chat History */}
          <div className="space-y-1 pt-2 border-t border-[#2f2f2f]">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2">History</p>
            {chatHistory.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveChatId(item.id)}
                className={`w-full px-2.5 py-1.5 rounded-xl text-xs text-left flex items-center justify-between group transition-colors cursor-pointer ${
                  activeChatId === item.id 
                    ? 'bg-[#262626] text-white font-semibold' 
                    : 'text-slate-400 hover:bg-[#212121] hover:text-slate-200'
                }`}
              >
                <span className="truncate pr-2">{item.title}</span>
                <span className="text-[10px] text-slate-600 group-hover:text-slate-500 shrink-0">{item.date}</span>
              </button>
            ))}
          </div>

        </div>

        {/* Bottom User / Account Card */}
        <div className="space-y-2 pt-3 border-t border-[#2f2f2f]">
          <div className="bg-[#212121] p-2.5 rounded-2xl border border-[#2f2f2f] flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-7 h-7 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                {currentAccountEmail.slice(0, 1).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-white truncate">{currentAccountEmail}</p>
                <p className="text-[10px] text-emerald-400 font-mono">ChatGPT Plus • Active</p>
              </div>
            </div>
            <button
              onClick={() => setShowLoginModal(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#2f2f2f] transition-colors"
              title="Ganti Akun / Info Login"
            >
              <Settings size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* ----------------------------------------------------------- */}
      {/* MAIN CHAT AREA (Authentic ChatGPT Web Experience)          */}
      {/* ----------------------------------------------------------- */}
      <main className="flex-1 flex flex-col h-full bg-[#212121] relative overflow-hidden">
        
        {/* Top Navbar */}
        <header className="h-14 px-4 sm:px-6 flex items-center justify-between border-b border-[#2f2f2f] bg-[#212121]/90 backdrop-blur-md shrink-0 z-10">
          <div className="flex items-center gap-2">
            <select
              value={model}
              onChange={(e) => setModel(e.target.value as any)}
              className="bg-[#2f2f2f] hover:bg-[#383838] border border-[#444] rounded-xl px-3 py-1.5 text-xs font-bold text-white cursor-pointer focus:outline-none flex items-center gap-2"
            >
              <option value="gpt-4o">ChatGPT Plus • GPT-4o</option>
              <option value="o3-mini">ChatGPT o3-mini (Reasoning)</option>
              <option value="gpt-4.5">ChatGPT Pro • GPT-4.5 Preview</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <AIAccountBadge
              activeEmail={currentAccountEmail}
              accounts={accounts}
              onSelectAccount={(email) => setCurrentAccountEmail(email)}
              onOpenAddModal={onOpenAccountSwitcher}
              variant="chatgpt"
              serviceName="ChatGPT"
            />
          </div>
        </header>

        {/* Chat History or Welcome Screen */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col space-y-6">
          {messages.length === 0 ? (
            <div className="w-full max-w-2xl mx-auto my-auto flex flex-col items-center text-center space-y-6 animate-in fade-in">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Where should we begin?
              </h1>

              {/* Starter Action Chips */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left">
                {[
                  { title: 'Analisis Operasional CCTV', desc: 'Periksa bandwidth dan konsumsi daya 8 kamera IP' },
                  { title: 'SOP Telemetri Berau Coal', desc: 'Buat checklist inspeksi MPPT inverter harian' },
                  { title: 'Integrasi Webhook Bot', desc: 'Hubungkan auto-reply bot WhatsApp & Telegram' },
                  { title: 'Audit Matriks Role RBAC', desc: 'Verifikasi pembatasan akun Super Admin' }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(`${item.title}: ${item.desc}`)}
                    className="p-3.5 rounded-2xl bg-[#2f2f2f] hover:bg-[#383838] border border-[#444] text-xs transition-all text-left cursor-pointer group"
                  >
                    <p className="font-bold text-white group-hover:text-emerald-400">{item.title}</p>
                    <p className="text-slate-400 text-[11px] mt-0.5">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="w-full max-w-3xl mx-auto space-y-6">
              {messages.map((m, idx) => (
                <div 
                  key={idx} 
                  className={`flex gap-3 text-sm leading-relaxed ${
                    m.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {m.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold shrink-0 mt-0.5 shadow">
                      <BrandIcon name="chatgpt" size={16} />
                    </div>
                  )}

                  <div className={`rounded-2xl p-4 max-w-[85%] ${
                    m.role === 'user' 
                      ? 'bg-[#2f2f2f] text-white border border-[#444]' 
                      : 'bg-[#1e1e1e] text-slate-100 border border-[#2f2f2f] space-y-2'
                  }`}>
                    <div className="whitespace-pre-wrap">{m.text}</div>
                    {m.timestamp && (
                      <span className="text-[10px] text-slate-500 block text-right mt-1">
                        {m.timestamp}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {isGenerating && (
                <div className="flex gap-3 text-sm items-center text-slate-400">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold shrink-0">
                    <BrandIcon name="chatgpt" size={16} />
                  </div>
                  <div className="flex items-center gap-2">
                    <RefreshCw size={14} className="animate-spin text-emerald-400" />
                    <span>ChatGPT sedang merumuskan jawaban cerdas...</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Input Area */}
        <div className="p-4 bg-[#212121] border-t border-[#2f2f2f] flex flex-col items-center shrink-0">
          <div className="w-full max-w-3xl bg-[#2f2f2f] border border-[#444] rounded-3xl p-3 shadow-2xl space-y-2">
            <textarea
              rows={2}
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask ChatGPT anything (misal: analisis sensor, kode integrasi, atau SOP operasional)..."
              className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none resize-none px-2 pt-1 font-sans"
            />

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleSend('Bantu saya menganalisis sistem operasional terintegrasi!')}
                  className="p-2 rounded-full hover:bg-[#3d3d3d] text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title="Lampirkan File / Analisis"
                >
                  <Plus size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Lakukan penelusuran web mendalam untuk update firmware MPPT')}
                  className="p-2 rounded-full hover:bg-[#3d3d3d] text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title="Search Web"
                >
                  <Globe size={18} />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSend('Mulai analisis suara / telemetri real-time')}
                  className="p-2 rounded-full hover:bg-[#3d3d3d] text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title="Voice Mode"
                >
                  <Mic size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => handleSend()}
                  disabled={!promptInput.trim() || isGenerating}
                  className="w-8 h-8 rounded-full bg-white hover:bg-slate-200 text-slate-950 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
                  title="Kirim pesan"
                >
                  <Send size={15} />
                </button>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">
            ChatGPT dapat membuat kesalahan. Periksa informasi penting.
          </p>
        </div>

      </main>

      {/* Login / Account Modal (In-Window) */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-[#212121] border border-[#3f3f3f] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#2f2f2f]">
              <div className="flex items-center gap-2">
                <BrandIcon name="chatgpt" size={20} />
                <h3 className="text-sm font-bold text-white">Akun ChatGPT In-App</h3>
              </div>
              <button
                onClick={() => setShowLoginModal(false)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1"
              >
                Tutup
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Pilih atau masukkan email akun OpenAI / ChatGPT untuk sesi kerja di jendela ini:
            </p>

            <div className="space-y-2">
              <button
                onClick={() => handleLoginSubmit(undefined, activeEmail)}
                className="w-full p-3 rounded-xl bg-[#2a2a2a] hover:bg-[#333] border border-[#3a3a3a] text-xs flex items-center justify-between text-left cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-white text-[10px] font-bold">
                    G
                  </div>
                  <div>
                    <p className="font-bold text-white">{activeEmail}</p>
                    <p className="text-[10px] text-slate-400">Google Connected Account</p>
                  </div>
                </div>
                <CheckCircle2 size={16} className="text-emerald-400" />
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-3 pt-2">
              <label className="text-[11px] font-bold text-slate-400 block">Gunakan Email Lain:</label>
              <input
                type="email"
                required
                value={inputEmail}
                onChange={(e) => setInputEmail(e.target.value)}
                placeholder="nama@perusahaan.com"
                className="w-full bg-[#171717] border border-[#3a3a3a] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Terapkan Akun di Jendela Ini</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
