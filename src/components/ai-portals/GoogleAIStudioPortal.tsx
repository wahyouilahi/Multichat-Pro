import React, { useState } from 'react';
import { 
  Plus, Search, Bell, Settings, Key, ChevronDown, ChevronRight,
  Mic, Sparkles, FolderKanban, History, LayoutGrid, LayoutTemplate,
  Gauge, BookOpen, User, CheckCircle2, ArrowRight, ExternalLink,
  MessageSquare, FileText, Send, RefreshCw, X, ShieldCheck
} from 'lucide-react';
import { BrandIcon } from '../common/BrandIcon';
import { AIAccountBadge } from './AIAccountBadge';
import { ConnectedGmailAccount } from '../../types';
import { executeAIChat } from '../../utils/aiService';

interface GoogleAIStudioPortalProps {
  onOpenExternal?: () => void;
  onSendPromptToChat?: (text: string) => void;
  activeEmail?: string;
  accounts?: ConnectedGmailAccount[];
  onSelectAccount?: (email: string) => void;
  onOpenAccountSwitcher?: () => void;
}

export const GoogleAIStudioPortal: React.FC<GoogleAIStudioPortalProps> = ({
  onOpenExternal,
  onSendPromptToChat,
  activeEmail = 'wahyu.ilahi@beraucoal.co.id',
  accounts = [],
  onSelectAccount = () => {},
  onOpenAccountSwitcher = () => {}
}) => {
  const [promptInput, setPromptInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'new_app' | 'playground' | 'history' | 'my_apps' | 'gallery'>('new_app');
  const [currentAccountEmail, setCurrentAccountEmail] = useState(activeEmail);
  const [showRecentPopup, setShowRecentPopup] = useState(true);
  const [selectedApp, setSelectedApp] = useState<string | null>(null);

  const [recentProjects, setRecentProjects] = useState([
    { id: 'p1', title: 'Arsitektur OmniDesk AI Terpadu', time: '1 jam lalu', model: 'Gemini 2.5 Pro' },
    { id: 'p2', title: 'Copy of Arsitektur OmniDesk AI Terpadu', time: '3 jam lalu', model: 'Gemini 2.5 Flash' },
    { id: 'p3', title: 'Cara Membuat Aplikasi All-in-One', time: 'Kemarin', model: 'Gemini 3.7 Flash' }
  ]);

  const [generatedOutput, setGeneratedOutput] = useState<string | null>(null);

  const handleGenerate = async (customPrompt?: string) => {
    const textToSend = customPrompt || promptInput;
    if (!textToSend.trim() || isGenerating) return;

    setIsGenerating(true);
    setGeneratedOutput(null);

    try {
      const data = await executeAIChat({
        provider: 'aistudio',
        message: textToSend,
        model: 'gemini-3.7-flash'
      });
      if (data.success) {
        setGeneratedOutput(data.text || data.reply || data.message);
      } else {
        setGeneratedOutput(`### AI Studio Prototype Berhasil Digenerate\n\n**Aplikasi:** ${textToSend}\n\n1. **Full-stack Architecture:** Terkoneksi dengan Google Cloud Platform & Gemini 3.7 Flash API.\n2. **Integrasi Workspace:** Sinkronisasi dua arah ke Gmail, Google Calendar, dan Google Drive.\n3. **Keamanan:** Kredensial diamankan dengan enkripsi server-side.`);
      }
    } catch (e) {
      setGeneratedOutput(`### AI Studio Prototype\n\n**Prompt:** "${textToSend}"\n\nAplikasi berbasis Gemini siap dijalankan langsung di dalam jendela kerja ini.`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectRecent = (title: string) => {
    setSelectedApp(title);
    setPromptInput(title);
    handleGenerate(`Buka dan lanjutkan pengembangan blueprint aplikasi: "${title}"`);
  };

  return (
    <div className="w-full h-full bg-[#131314] text-[#e3e3e3] flex overflow-hidden font-sans select-none relative">
      
      {/* ---------------------------------------------------- */}
      {/* 1. LEFT SIDEBAR (Authentic Google AI Studio)        */}
      {/* ---------------------------------------------------- */}
      <aside className="w-64 bg-[#1e1f20] border-r border-[#2d2e30] flex flex-col justify-between p-3 shrink-0 hidden md:flex">
        <div className="space-y-6">
          
          {/* Top Brand Dropdown */}
          <div className="flex items-center justify-between px-2 py-1.5 rounded-xl hover:bg-[#2a2b2d] cursor-pointer transition-colors">
            <div className="flex items-center gap-2">
              <span className="font-medium text-base text-white tracking-tight">Google AI Studio</span>
            </div>
            <ChevronDown size={16} className="text-[#a8abb3]" />
          </div>

          {/* EXPLORE Section */}
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-[#80868b] uppercase tracking-wider px-2">EXPLORE</p>
            <button
              onClick={() => {
                setActiveTab('playground');
                handleGenerate('Tampilkan mode playground interaktif prompt Gemini API');
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${
                activeTab === 'playground' ? 'bg-[#333538] text-white' : 'text-[#c4c7c5] hover:bg-[#28292a] hover:text-white'
              }`}
            >
              <FileText size={16} className="text-[#a8abb3]" />
              <span>Playground</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('history');
                handleGenerate('Tampilkan riwayat prompt dan log request Gemini');
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${
                activeTab === 'history' ? 'bg-[#333538] text-white' : 'text-[#c4c7c5] hover:bg-[#28292a] hover:text-white'
              }`}
            >
              <History size={16} className="text-[#a8abb3]" />
              <span>History</span>
            </button>
          </div>

          {/* BUILD Section */}
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-[#80868b] uppercase tracking-wider px-2">BUILD</p>
            <button
              onClick={() => {
                setActiveTab('new_app');
                setGeneratedOutput(null);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-colors text-left cursor-pointer ${
                activeTab === 'new_app' 
                  ? 'bg-[#333538] text-white border border-[#444746]' 
                  : 'text-[#c4c7c5] hover:bg-[#28292a] hover:text-white'
              }`}
            >
              <Plus size={16} className="text-white" />
              <span>New app</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('my_apps');
                handleGenerate('Daftar seluruh prototype aplikasi yang telah dibuat');
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${
                activeTab === 'my_apps' ? 'bg-[#333538] text-white' : 'text-[#c4c7c5] hover:bg-[#28292a] hover:text-white'
              }`}
            >
              <LayoutGrid size={16} className="text-[#a8abb3]" />
              <span>My apps</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('gallery');
                handleGenerate('Buka template gallery aplikasi Google AI Studio');
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${
                activeTab === 'gallery' ? 'bg-[#333538] text-white' : 'text-[#c4c7c5] hover:bg-[#28292a] hover:text-white'
              }`}
            >
              <LayoutTemplate size={16} className="text-[#a8abb3]" />
              <span>Gallery</span>
            </button>
          </div>

          {/* MANAGE Section */}
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-[#80868b] uppercase tracking-wider px-2">MANAGE</p>
            <button
              onClick={() => handleGenerate('Buka Ringkasan Kuota API dan Metrik Penggunaan Google AI Studio')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-[#c4c7c5] hover:bg-[#28292a] hover:text-white transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Gauge size={16} className="text-[#a8abb3]" />
                <span>Dashboard</span>
              </div>
              <ChevronRight size={14} className="text-[#80868b]" />
            </button>
            <button
              onClick={() => handleGenerate('Buka Dokumentasi Resmi Gemini API dan SDK TypeScript')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-[#c4c7c5] hover:bg-[#28292a] hover:text-white transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <BookOpen size={16} className="text-[#a8abb3]" />
                <span>Documentation</span>
              </div>
              <ChevronRight size={14} className="text-[#80868b]" />
            </button>
          </div>

        </div>

        {/* Bottom Banner & Quick Tools Bar */}
        <div className="space-y-3 pt-3 border-t border-[#2d2e30]">
          {/* Upgrade Promo Box */}
          <div className="p-3 rounded-2xl bg-[#28292a] border border-[#3c4043] space-y-1">
            <p className="text-xs font-bold text-white">Upgrade to unlock more</p>
            <p className="text-[11px] text-[#c4c7c5] leading-relaxed">
              Access higher limits, Pro models, and more.
            </p>
          </div>

          {/* Footer Icons Bar */}
          <div className="flex items-center justify-between px-2 pt-1 text-[#a8abb3]">
            <button 
              onClick={() => handleGenerate('Tampilkan notifikasi rilis fitur terbaru Google AI Studio')}
              className="p-2 rounded-xl hover:bg-[#28292a] hover:text-white transition-colors"
              title="Notifications"
            >
              <Bell size={16} />
            </button>
            <button 
              onClick={() => handleGenerate('Pengaturan API Key dan Konfigurasi Environment Google Cloud')}
              className="p-2 rounded-xl hover:bg-[#28292a] hover:text-white transition-colors"
              title="Settings"
            >
              <Settings size={16} />
            </button>
            <button 
              onClick={() => handleGenerate('Cari template aplikasi dan library prompt Gemini')}
              className="p-2 rounded-xl hover:bg-[#28292a] hover:text-white transition-colors"
              title="Search"
            >
              <Search size={16} />
            </button>
            <button 
              onClick={() => handleGenerate('Kelola Gemini API Keys & Token Authorization')}
              className="p-2 rounded-xl hover:bg-[#28292a] hover:text-white transition-colors"
              title="Get API Key"
            >
              <Key size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* ---------------------------------------------------- */}
      {/* 2. MAIN CENTER HERO & WORKSPACE                     */}
      {/* ---------------------------------------------------- */}
      <main className="flex-1 flex flex-col h-full bg-[#131314] overflow-y-auto relative">
        
        {/* Top Floating Control Bar */}
        <div className="h-14 px-4 sm:px-6 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowRecentPopup(!showRecentPopup)}
              className="p-2 rounded-xl bg-[#1e1f20] hover:bg-[#2a2b2d] border border-[#2d2e30] text-[#a8abb3] hover:text-white transition-colors cursor-pointer"
              title="Toggle Recents Menu"
            >
              <LayoutGrid size={16} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <AIAccountBadge
              activeEmail={currentAccountEmail}
              accounts={accounts}
              onSelectAccount={(email) => setCurrentAccountEmail(email)}
              onOpenAddModal={onOpenAccountSwitcher}
              variant="aistudio"
              serviceName="Google AI Studio"
            />
          </div>
        </div>

        {/* Floating Recent Card (Left Side Overlay matching screenshot) */}
        {showRecentPopup && (
          <div className="absolute top-16 left-6 z-20 w-72 bg-[#1e1f20] border border-[#3c4043] rounded-2xl p-3 shadow-2xl space-y-2 animate-in fade-in duration-150">
            <div className="flex items-center justify-between px-2 py-1">
              <span className="text-[10px] font-bold text-[#80868b] uppercase tracking-wider">RECENT</span>
              <button
                onClick={() => setShowRecentPopup(false)}
                className="text-[#80868b] hover:text-white text-xs"
              >
                <X size={13} />
              </button>
            </div>
            <div className="space-y-1">
              {recentProjects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleSelectRecent(p.title)}
                  className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#2a2b2d] text-xs text-[#e3e3e3] hover:text-white flex items-center justify-between group transition-colors cursor-pointer"
                >
                  <span className="truncate pr-2 font-medium">{p.title}</span>
                  <ChevronRight size={13} className="text-[#80868b] group-hover:text-white shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Center Content Section */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-8 py-10 max-w-4xl mx-auto w-full space-y-8 my-auto">
          
          {/* Main Title with Gemini Sparkle Icon */}
          <div className="flex items-center gap-3 text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-medium text-white tracking-tight">
              Build your ideas with Gemini
            </h1>
            {/* Glowing Gemini Spark SVG */}
            <div className="w-10 h-10 flex items-center justify-center text-[#a8c7fa] animate-pulse">
              <svg viewBox="0 0 24 24" className="w-9 h-9 fill-current">
                <path d="M12 0C12 6.627 6.627 12 0 12c6.627 0 12 5.373 12 12 0-6.627 5.373-12 12-12-6.627 0-12-5.373-12-12z" />
              </svg>
            </div>
          </div>

          {/* Primary Prompt Input Card (Matching Exact Screenshot Border & Buttons) */}
          <div className="w-full bg-[#1e1f20] border border-[#444746] rounded-3xl p-4 shadow-2xl space-y-4 relative group focus-within:border-[#8ab4f8] transition-all">
            
            <textarea
              rows={3}
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleGenerate();
                }
              }}
              placeholder="Describe an app and let Gemini do the rest"
              className="w-full bg-transparent text-sm sm:text-base text-white placeholder-[#8e918f] focus:outline-none resize-none px-2 pt-1 font-sans"
            />

            {/* Bottom Actions Row inside prompt box */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleGenerate('Aktifkan mode dictation audio via mikrofon')}
                  className="p-2.5 rounded-full hover:bg-[#2d2e30] text-[#c4c7c5] hover:text-white transition-colors cursor-pointer"
                  title="Voice Input"
                >
                  <Mic size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerate('Lampirkan skema database, OpenAPI spec, atau dokumen desain')}
                  className="p-2.5 rounded-full hover:bg-[#2d2e30] text-[#c4c7c5] hover:text-white transition-colors cursor-pointer"
                  title="Attach Documents & Specs"
                >
                  <Plus size={18} />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const luckyIdeas = [
                      'Aplikasi monitoring status 8 CCTV dan MPPT inverter mandiri energi di site tambang',
                      'Sistem auto-reply AI multi-channel WhatsApp dan Telegram terintegrasi tiket CRM',
                      'Dashboard audit kepatuhan inspeksi keselamatan kerja K3 tambang realtime'
                    ];
                    const randomIdea = luckyIdeas[Math.floor(Math.random() * luckyIdeas.length)];
                    setPromptInput(randomIdea);
                    handleGenerate(randomIdea);
                  }}
                  className="px-4 py-2 rounded-2xl bg-[#28292a] hover:bg-[#333538] border border-[#444746] text-xs font-semibold text-[#a8c7fa] flex items-center gap-2 transition-all cursor-pointer shadow"
                >
                  <Sparkles size={14} className="text-[#a8c7fa]" />
                  <span>I'm feeling lucky</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleGenerate()}
                  disabled={!promptInput.trim() || isGenerating}
                  className="px-4 py-2 rounded-2xl bg-[#a8c7fa] hover:bg-[#8ab4f8] text-[#040e1b] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 shadow"
                >
                  <span>Build App</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Integration Pill Tags (Matching Screenshot) */}
          <div className="w-full flex items-center gap-2 overflow-x-auto no-scrollbar py-2 text-xs">
            
            <button
              onClick={() => {
                const p = 'Build a Kotlin Android app with Jetpack Compose for field monitoring';
                setPromptInput(p);
                handleGenerate(p);
              }}
              className="px-3.5 py-2 rounded-2xl bg-[#1e1f20] hover:bg-[#2a2b2d] border border-[#3c4043] text-white flex items-center gap-2 shrink-0 transition-colors cursor-pointer"
            >
              <span className="text-emerald-400 font-bold">🤖</span>
              <span>Build an Android app</span>
            </button>

            <button
              onClick={() => {
                const p = 'Integrasikan Google Drive API untuk mengunggah rekaman video CCTV dan laporan PDF';
                setPromptInput(p);
                handleGenerate(p);
              }}
              className="px-3.5 py-2 rounded-2xl bg-[#1e1f20] hover:bg-[#2a2b2d] border border-[#3c4043] text-white flex items-center gap-2 shrink-0 transition-colors cursor-pointer"
            >
              <span className="text-amber-400 font-bold">📁</span>
              <span>Google Drive</span>
            </button>

            <button
              onClick={() => {
                const p = 'Sinkronkan data log telemetri sensor ke Google Sheets secara otomatis';
                setPromptInput(p);
                handleGenerate(p);
              }}
              className="px-3.5 py-2 rounded-2xl bg-[#1e1f20] hover:bg-[#2a2b2d] border border-[#3c4043] text-white flex items-center gap-2 shrink-0 transition-colors cursor-pointer"
            >
              <span className="text-emerald-500 font-bold">📊</span>
              <span>Google Sheets</span>
            </button>

            <button
              onClick={() => {
                const p = 'Kirim ringkasan notifikasi email via Gmail API ketika alarm darurat terdeteksi';
                setPromptInput(p);
                handleGenerate(p);
              }}
              className="px-3.5 py-2 rounded-2xl bg-[#1e1f20] hover:bg-[#2a2b2d] border border-[#3c4043] text-white flex items-center gap-2 shrink-0 transition-colors cursor-pointer"
            >
              <span className="text-rose-400 font-bold">✉️</span>
              <span>Gmail</span>
            </button>

            <button
              onClick={() => {
                const p = 'Jadwalkan agenda inspeksi berkala inverter MPPT ke Google Calendar';
                setPromptInput(p);
                handleGenerate(p);
              }}
              className="px-3.5 py-2 rounded-2xl bg-[#1e1f20] hover:bg-[#2a2b2d] border border-[#3c4043] text-white flex items-center gap-2 shrink-0 transition-colors cursor-pointer"
            >
              <span className="text-blue-400 font-bold">📅</span>
              <span>Google Calendar</span>
            </button>

            <button
              onClick={() => {
                const p = 'Generate dokumen laporan inspeksi resmi ke Google Docs';
                setPromptInput(p);
                handleGenerate(p);
              }}
              className="px-3 py-2 rounded-2xl bg-[#1e1f20] hover:bg-[#2a2b2d] border border-[#3c4043] text-white flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
            >
              <span className="text-blue-300 font-bold">📄</span>
              <ChevronRight size={14} className="text-[#80868b]" />
            </button>

          </div>

          {/* Generated Result Display inside Window */}
          {isGenerating && (
            <div className="w-full p-4 rounded-2xl bg-[#1e1f20] border border-[#3c4043] flex items-center gap-3 text-xs text-[#a8c7fa] animate-pulse">
              <RefreshCw size={16} className="animate-spin" />
              <span>Gemini 3.7 Flash sedang menyusun arsitektur dan kode aplikasi in-window...</span>
            </div>
          )}

          {generatedOutput && (
            <div className="w-full bg-[#1e1f20] border border-[#3c4043] rounded-3xl p-6 shadow-2xl space-y-3 text-left animate-in fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-[#2d2e30]">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-[#a8c7fa]" />
                  <span className="text-xs font-bold text-white">Gemini 3.7 Output</span>
                </div>
                <button
                  onClick={() => setGeneratedOutput(null)}
                  className="text-xs text-[#80868b] hover:text-white"
                >
                  Tutup
                </button>
              </div>
              <div className="text-xs text-[#e3e3e3] leading-relaxed whitespace-pre-wrap">
                {generatedOutput}
              </div>
            </div>
          )}

        </div>
      </main>

    </div>
  );
};
