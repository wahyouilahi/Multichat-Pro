import React, { useState } from 'react';
import { 
  Send, RefreshCw, 
  Copy, Plus, Trash2, Settings2, Sliders, 
  Clock, Hash, Share2, Library, ChevronDown,
  Check, MessageSquare, AlertCircle, ArrowUpRight,
  ShieldCheck, Lock, Mail, ExternalLink,
  Code2, Eye, Compass, BookOpen, Layers, Terminal,
  CheckCircle2, Globe, Lightbulb, Play, Download,
  Maximize2, Minimize2, ArrowLeft, ArrowRight
} from 'lucide-react';
import { PlatformId, AIMessage, AIThread, AppUser, ConnectedGmailAccount } from '../types';
import { ROLE_METADATA } from '../utils/rbac';
import { GmailAccountSwitcherModal } from '../components/gmail/GmailAccountSwitcherModal';
import { BrandIcon } from '../components/common/BrandIcon';
import { AIAccountBadge } from '../components/ai-portals/AIAccountBadge';

// Official Website Portal Components
import { DolaWebPortal } from '../components/ai-portals/DolaWebPortal';
import { GoogleAIStudioPortal } from '../components/ai-portals/GoogleAIStudioPortal';
import { ChatGPTWebPortal } from '../components/ai-portals/ChatGPTWebPortal';
import { ClaudeWebPortal } from '../components/ai-portals/ClaudeWebPortal';
import { QwenWebPortal } from '../components/ai-portals/QwenWebPortal';

interface AIWorkspacePageProps {
  initialProvider?: PlatformId | string;
  onNavigateToCompare?: (promptText: string) => void;
  onSaveToPrompts?: (title: string, content: string) => void;
  currentUser?: AppUser;
  threads?: AIThread[];
  onSaveThread?: (thread: AIThread) => void;
  onDeleteThread?: (threadId: string) => void;
  activeGmailEmail?: string;
  gmailAccounts?: ConnectedGmailAccount[];
  onSelectGmailAccount?: (email: string) => void;
  onAddGmailAccount?: (email: string, label: string) => void;
  onRemoveGmailAccount?: (id: string) => void;
}

export const AIWorkspacePage: React.FC<AIWorkspacePageProps> = ({
  initialProvider = 'dola',
  onNavigateToCompare,
  onSaveToPrompts,
  currentUser,
  threads = [],
  onSaveThread,
  onDeleteThread,
  activeGmailEmail = 'wahyou.ilahi@gmail.com',
  gmailAccounts = [],
  onSelectGmailAccount = () => {},
  onAddGmailAccount = () => {},
  onRemoveGmailAccount = () => {}
}) => {
  // Normalize provider in case legacy ids are passed
  const getNormalizedProvider = (p?: PlatformId | string): PlatformId => {
    if (p === 'chatgpt_1' || p === 'chatgpt_2') return 'chatgpt';
    if (p === 'claude_1' || p === 'claude_2') return 'claude';
    if (p === 'chatgpt' || p === 'claude' || p === 'aistudio' || p === 'dola' || p === 'qwen') return p as PlatformId;
    return 'dola';
  };

  const normalizedInitialProvider = getNormalizedProvider(initialProvider);

  const [activeProvider, setActiveProvider] = useState<PlatformId>(normalizedInitialProvider);
  
  // Default to 'website' so clicking any AI immediately displays its official default website interface!
  const [viewMode, setViewMode] = useState<'website' | 'chat'>('website');

  // Sync state whenever parent navigates to a new provider
  React.useEffect(() => {
    const nextProvider = getNormalizedProvider(initialProvider);
    setActiveProvider(nextProvider);
    setViewMode('website');
    if (nextProvider === 'aistudio') setModel('gemini-3.7-flash');
    else if (nextProvider === 'chatgpt') setModel('gpt-4o');
    else if (nextProvider === 'claude') setModel('claude-3-5-sonnet');
    else if (nextProvider === 'dola') setModel('dola-assistant-v2');
    else if (nextProvider === 'qwen') setModel('qwen-2.5-72b');
  }, [initialProvider]);

  const [model, setModel] = useState<string>(() => {
    if (normalizedInitialProvider === 'chatgpt') return 'gpt-4o';
    if (normalizedInitialProvider === 'claude') return 'claude-3-5-sonnet';
    if (normalizedInitialProvider === 'dola') return 'dola-assistant-v2';
    if (normalizedInitialProvider === 'qwen') return 'qwen-2.5-72b';
    return 'gemini-3.7-flash';
  });
  const [temperature, setTemperature] = useState<number>(0.7);
  const [systemPrompt, setSystemPrompt] = useState<string>('You are an enterprise AI assistant powering operations for MultiChat Pro.');
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);
  const [showArtifactDrawer, setShowArtifactDrawer] = useState(false);
  const [isGmailModalOpen, setIsGmailModalOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Qwen specific toggles
  const [qwenWebSearch, setQwenWebSearch] = useState(true);
  const [qwenDeepThinking, setQwenDeepThinking] = useState(false);

  // Local fallback if no external threads passed
  const [localThreads, setLocalThreads] = useState<AIThread[]>([
    {
      id: 'thread_fallback_1',
      provider: 'aistudio',
      title: 'Sizing Panel Surya & CCTV Off-Grid',
      model: 'gemini-3.7-flash',
      updatedAt: '10:30 AM',
      messages: [
        {
          id: 'aim_1',
          role: 'user',
          content: 'Jelaskan cara membuat sistem CCTV menggunakan solar panel untuk lokasi tambang tanpa PLN.',
          timestamp: '10:28 AM',
          provider: 'aistudio',
          model: 'gemini-3.7-flash'
        },
        {
          id: 'aim_2',
          role: 'assistant',
          content: `### Rekomendasi Teknis Sistem CCTV Solar Panel Mandiri Energi

**1. Analisis Beban Konsumsi:**
- 8 Kamera IP PTZ 4K @ 15W = 120W
- 1 Switch Industrial PoE + Router = 35W
- Total Konsumsi Berjalan: **155 Watt** (~3.72 kWh per hari)

**2. Rekomendasi Solar Array & Baterai:**
- **Panel Surya:** 3x 450Wp Mono Half-Cut Tier-1 (Total 1.350 Wp).
- **Baterai Storage:** Baterai LiFePO4 24V 400Ah (Daya cadangan 2 hari otonom tanpa sinar matahari).
- **Solar Controller:** Smart MPPT 60A/100V dengan protokol telemetri RS485 yang siap terintegrasi ke MultiChat Pro Dashboard.`,
          timestamp: '10:30 AM',
          provider: 'aistudio',
          model: 'gemini-3.7-flash',
          tokenUsage: { promptTokens: 32, completionTokens: 184, totalTokens: 216 },
          durationMs: 1140
        }
      ]
    }
  ]);

  const activeThreadList = (threads.length > 0 ? threads : localThreads).filter(
    t => t.provider === activeProvider || !t.provider
  );
  
  const [activeThreadId, setActiveThreadId] = useState<string>(activeThreadList[0]?.id || '');
  const currentThread = activeThreadList.find(t => t.id === activeThreadId) || activeThreadList[0];

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleProviderChange = (pId: PlatformId) => {
    setActiveProvider(pId);
    if (pId === 'aistudio') setModel('gemini-3.7-flash');
    else if (pId === 'chatgpt' || pId === 'chatgpt_1' || pId === 'chatgpt_2') setModel('gpt-4o');
    else if (pId === 'claude' || pId === 'claude_1' || pId === 'claude_2') setModel('claude-3-5-sonnet');
    else if (pId === 'dola') setModel('dola-assistant-v2');
    else if (pId === 'qwen') setModel('qwen-2.5-72b');
    // Keep website view as default when switching between AI apps
  };

  const officialUrls: Record<string, string> = {
    aistudio: 'https://aistudio.google.com',
    chatgpt: 'https://chatgpt.com',
    claude: 'https://claude.ai',
    dola: 'https://dola.ai',
    qwen: 'https://chat.qwenlm.ai'
  };

  const handleOpenExternalWebsite = (pId?: PlatformId) => {
    const targetId = pId || activeProvider;
    const targetUrl = officialUrls[targetId] || 'https://dola.ai';
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    triggerToast(`Membuka situs resmi ${getProviderMeta(targetId).name} di jendela baru...`);
  };

  const handleDraftInGmail = (text: string, subject: string) => {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    triggerToast(`Membuka draf Gmail terhubung (${activeGmailEmail})`);
  };

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || inputText;
    if (!textToSend.trim() || isGenerating) return;

    setInputText('');

    const newUserMsg: AIMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      provider: activeProvider,
      model
    };

    let targetThread = currentThread;
    if (!targetThread) {
      targetThread = {
        id: `thread_${Date.now()}`,
        userId: currentUser?.id,
        provider: activeProvider,
        title: textToSend.slice(0, 32) + '...',
        model,
        systemPrompt,
        temperature,
        messages: [],
        updatedAt: 'Baru saja'
      };
    }

    const updatedMessages = [...(targetThread.messages || []), newUserMsg];
    const threadTitle = targetThread.messages.length === 0 ? textToSend.slice(0, 36) : targetThread.title;
    
    const updatedThread: AIThread = {
      ...targetThread,
      title: threadTitle,
      messages: updatedMessages,
      updatedAt: 'Baru saja'
    };

    if (onSaveThread) {
      onSaveThread(updatedThread);
    } else {
      setLocalThreads(prev => [updatedThread, ...prev.filter(t => t.id !== targetThread?.id)]);
    }
    setActiveThreadId(targetThread.id);

    setIsGenerating(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: activeProvider,
          message: textToSend,
          model,
          systemPrompt,
          temperature,
          webSearch: qwenWebSearch,
          deepThinking: qwenDeepThinking
        })
      });

      const data = await response.json();
      if (data.success) {
        const assistantMsg: AIMessage = {
          id: `msg_a_${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          provider: activeProvider,
          model: data.model || model,
          tokenUsage: data.usage || { promptTokens: 45, completionTokens: 210, totalTokens: 255 },
          durationMs: data.durationMs || 980
        };

        const finalizedThread: AIThread = {
          ...updatedThread,
          messages: [...updatedMessages, assistantMsg]
        };

        if (onSaveThread) {
          onSaveThread(finalizedThread);
        } else {
          setLocalThreads(prev => prev.map(t => t.id === targetThread.id ? finalizedThread : t));
        }
      } else {
        triggerToast('Error merespons: ' + (data.error || 'Server error'));
      }
    } catch (err: any) {
      triggerToast('Gagal menghubungi engine AI.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNewThread = () => {
    const newT: AIThread = {
      id: `thread_${Date.now()}`,
      userId: currentUser?.id,
      provider: activeProvider,
      title: `Sesi Baru ${getProviderMeta(activeProvider).name}`,
      model,
      systemPrompt,
      temperature,
      messages: [],
      updatedAt: 'Baru saja'
    };
    if (onSaveThread) {
      onSaveThread(newT);
    } else {
      setLocalThreads(prev => [newT, ...prev]);
    }
    setActiveThreadId(newT.id);
    setViewMode('chat');
    triggerToast(`Sesi obrolan baru dimulai untuk ${getProviderMeta(activeProvider).name}`);
  };

  const handleDeleteThread = (threadId: string) => {
    if (confirm('Hapus riwayat sesi AI ini?')) {
      if (onDeleteThread) {
        onDeleteThread(threadId);
      } else {
        setLocalThreads(prev => prev.filter(t => t.id !== threadId));
      }
      triggerToast('Sesi AI berhasil dihapus.');
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    triggerToast('Disalin ke clipboard');
  };

  const getProviderMeta = (id: PlatformId) => {
    switch (id) {
      case 'chatgpt':
        return {
          id: 'chatgpt',
          name: 'ChatGPT',
          tagline: 'OpenAI GPT-4o & Reasoning Engine',
          officialUrl: 'https://chatgpt.com',
          accentBg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
          btnAccent: 'bg-emerald-600 hover:bg-emerald-500 text-white',
          themeColor: 'emerald',
          greeting: 'Apa yang bisa saya bantu untuk operasional hari ini?',
          sampleCards: [
            { title: 'Buat Diagram & Alur', desc: 'Rancang arsitektur CCTV dan sensor telemetri off-grid' },
            { title: 'Optimasi Kode Script', desc: 'Review skrip otomasi integrasi WhatsApp & Telegram' },
            { title: 'Analisis MoU Kontrak', desc: 'Ekstrak SLA dan poin penalti dari dokumen vendor' },
            { title: 'SOP Keamanan Lapangan', desc: 'Buat checklist audit pemeliharaan rutin panel surya' }
          ]
        };
      case 'claude':
        return {
          id: 'claude',
          name: 'Claude AI',
          tagline: 'Anthropic Claude 3.5 Sonnet Artifacts',
          officialUrl: 'https://claude.ai',
          accentBg: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
          btnAccent: 'bg-amber-600 hover:bg-amber-500 text-white',
          themeColor: 'amber',
          greeting: 'Selamat bertugas. Bagaimana Claude dapat membantu arsitektur Anda?',
          sampleCards: [
            { title: 'Claude Artifact: Schema DB', desc: 'Rancang DDL tabel telemetri multi-tenant PostgreSQL' },
            { title: 'Ekspansi Laporan Teknis', desc: 'Tulis dokumen kajian teknis efisiensi daya MPPT' },
            { title: 'Audit Keamanan RBAC', desc: 'Validasi matriks otorisasi per level user enterprise' },
            { title: 'Konseptualisasi Solusi IoT', desc: 'Pola edge computing untuk gateway telemetri tambang' }
          ]
        };
      case 'dola':
        return {
          id: 'dola',
          name: 'Dola',
          tagline: 'AI Calendar & Operations Assistant',
          officialUrl: 'https://dola.ai',
          accentBg: 'bg-violet-500/10 border-violet-500/30 text-violet-300',
          btnAccent: 'bg-violet-600 hover:bg-violet-500 text-white',
          themeColor: 'violet',
          greeting: 'Halo! Saya Dola, asisten jadwal dan operasional cerdas Anda.',
          sampleCards: [
            { title: 'Jadwalkan Review Berau Coal', desc: 'Sinkronkan rapat mingguan tim CCTV besok pukul 14:00 WITA' },
            { title: 'Ekstrak Jadwal dari Chat WA', desc: 'Konversi percakapan vendor menjadi Google Calendar event' },
            { title: 'Pengingat Maintenance MPPT', desc: 'Set notifikasi berkala inspeksi solar baterai setiap 14 hari' },
            { title: 'Broadcast Notulen Rapat', desc: 'Kirim summary hasil meeting ke Telegram group ops' }
          ]
        };
      case 'qwen':
        return {
          id: 'qwen',
          name: 'Qwen',
          tagline: 'Alibaba Cloud Qwen 2.5 72B & Deep Thinking',
          officialUrl: 'https://chat.qwenlm.ai',
          accentBg: 'bg-fuchsia-500/10 border-fuchsia-500/30 text-fuchsia-300',
          btnAccent: 'bg-fuchsia-600 hover:bg-fuchsia-500 text-white',
          themeColor: 'fuchsia',
          greeting: 'Selamat datang di Qwen 2.5. Siap dengan deep reasoning & code analysis.',
          sampleCards: [
            { title: 'Deep Reasoning Kalkulasi', desc: 'Hitung degradasi baterai LiFePO4 pada suhu 42°C selama 3 tahun' },
            { title: 'Bilingual Technical Translate', desc: 'Terjemahkan manual hardware CCTV Hikvision Mandarin ke Indonesia' },
            { title: 'Optimasi Query Database', desc: 'Tulis query agregasi data telemetri 10 juta baris per detik' },
            { title: 'Analisis Algoritma MPPT', desc: 'Simulasikan kurva P-V tracker solar cell kondisi bayangan awan' }
          ]
        };
      default:
        return {
          id: 'aistudio',
          name: 'Google AI Studio',
          tagline: 'Google DeepMind Gemini 3.7 Flash Studio IDE',
          officialUrl: 'https://aistudio.google.com',
          accentBg: 'bg-blue-500/10 border-blue-500/30 text-blue-300',
          btnAccent: 'bg-blue-600 hover:bg-blue-500 text-white',
          themeColor: 'blue',
          greeting: 'Google AI Studio Workspace — Multi-Modal Gemini 3.7 & 1M Context Window',
          sampleCards: [
            { title: 'Gemini Multimodal Analysis', desc: 'Analisis skematik kelistrikan CCTV solar panel off-grid' },
            { title: 'Large Context Prompting', desc: 'Proses dokumen tender 500 halaman dalam 1 kali prompt' },
            { title: 'Generasi Script Backend', desc: 'Buat endpoint proxy Express + TypeScript untuk webhook' },
            { title: 'Grounding Search Realtime', desc: 'Cari spesifikasi komponen inverter MPPT industri terbaru' }
          ]
        };
    }
  };

  const meta = getProviderMeta(activeProvider);

  const providerList: { id: PlatformId; name: string }[] = [
    { id: 'dola', name: 'Dola' },
    { id: 'aistudio', name: 'Google AI Studio' },
    { id: 'chatgpt', name: 'ChatGPT' },
    { id: 'claude', name: 'Claude AI' },
    { id: 'qwen', name: 'Qwen' }
  ];

  return (
    <div className="flex h-full w-full bg-slate-950 overflow-hidden relative select-none flex-col">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-2xl flex items-center gap-2 animate-in fade-in">
          <BrandIcon name={activeProvider} size={14} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Universal Window / Browser Chrome Bar */}
      <div className="h-14 px-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between z-20 shrink-0">
        
        {/* Left: Window Traffic Dots & AI Engine Tabs */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 pr-2 border-r border-slate-800">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 hover:bg-rose-500 transition-colors cursor-pointer" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 hover:bg-amber-500 transition-colors cursor-pointer" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 hover:bg-emerald-500 transition-colors cursor-pointer" />
          </div>

          {/* AI Switcher Navigation Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
            {providerList.map((p) => {
              const isSelected = activeProvider === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handleProviderChange(p.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                    isSelected 
                      ? 'bg-slate-800 text-white shadow-md border border-slate-700' 
                      : 'bg-slate-900/60 border border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                  id={`tab-ai-${p.id}`}
                >
                  <BrandIcon name={p.id} size={16} />
                  <span>{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center/Right: Realistic Browser Address Bar */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-4">
          <div className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs font-mono text-slate-300">
            <Lock size={12} className="text-emerald-400 shrink-0" />
            <span className="text-slate-500">https://</span>
            <span className="text-white font-semibold truncate">
              {meta.officialUrl.replace('https://', '')}
            </span>
            <span className="ml-auto text-[10px] text-emerald-400 font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 shrink-0">
              OFFICIAL
            </span>
          </div>
        </div>

        {/* Right Actions: View Mode Switcher, Account Badge & Direct Open */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* Universal Active Account Badge for the selected AI window */}
          <AIAccountBadge
            activeEmail={activeGmailEmail}
            accounts={gmailAccounts}
            onSelectAccount={onSelectGmailAccount}
            onOpenAddModal={() => setIsGmailModalOpen(true)}
            variant={activeProvider}
            serviceName={meta.name}
          />

          {/* Toggle Website Mode vs MultiChat API Mode */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-0.5">
            <button
              onClick={() => setViewMode('website')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'website' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Tampilan Website Resmi Default"
            >
              <Globe size={13} />
              <span className="hidden sm:inline">Website Default</span>
            </button>
            <button
              onClick={() => setViewMode('chat')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'chat' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="MultiChat Enterprise API Workspace"
            >
              <MessageSquare size={13} />
              <span className="hidden sm:inline">MultiChat Stream</span>
            </button>
          </div>

          {/* Open in Dedicated Official Website */}
          <button
            onClick={() => handleOpenExternalWebsite(activeProvider)}
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            title={`Buka situs ${meta.name} di tab baru`}
            id={`btn-open-website-${activeProvider}`}
          >
            <span className="hidden lg:inline">Tab Baru</span>
            <ExternalLink size={13} className="text-blue-400" />
          </button>
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* VIEW 1: OFFICIAL WEBSITE WINDOW (Default Active View for any AI engine clicked!) */}
        {viewMode === 'website' ? (
          <div className="w-full h-full flex-1 overflow-hidden relative">
            {activeProvider === 'dola' && (
              <DolaWebPortal 
                onOpenExternal={() => handleOpenExternalWebsite('dola')}
                onSendPromptToChat={(p) => { setViewMode('chat'); handleSendMessage(p); }}
                activeEmail={activeGmailEmail}
                accounts={gmailAccounts}
                onSelectAccount={onSelectGmailAccount}
                onOpenAccountSwitcher={() => setIsGmailModalOpen(true)}
              />
            )}

            {activeProvider === 'aistudio' && (
              <GoogleAIStudioPortal
                onOpenExternal={() => handleOpenExternalWebsite('aistudio')}
                onSendPromptToChat={(p) => { setViewMode('chat'); handleSendMessage(p); }}
                activeEmail={activeGmailEmail}
                accounts={gmailAccounts}
                onSelectAccount={onSelectGmailAccount}
                onOpenAccountSwitcher={() => setIsGmailModalOpen(true)}
              />
            )}

            {activeProvider === 'chatgpt' && (
              <ChatGPTWebPortal
                onOpenExternal={() => handleOpenExternalWebsite('chatgpt')}
                onSendPromptToChat={(p) => { setViewMode('chat'); handleSendMessage(p); }}
                activeEmail={activeGmailEmail}
                accounts={gmailAccounts}
                onSelectAccount={onSelectGmailAccount}
                onOpenAccountSwitcher={() => setIsGmailModalOpen(true)}
              />
            )}

            {activeProvider === 'claude' && (
              <ClaudeWebPortal
                onOpenExternal={() => handleOpenExternalWebsite('claude')}
                onSendPromptToChat={(p) => { setViewMode('chat'); handleSendMessage(p); }}
                activeEmail={activeGmailEmail}
                accounts={gmailAccounts}
                onSelectAccount={onSelectGmailAccount}
                onOpenAccountSwitcher={() => setIsGmailModalOpen(true)}
              />
            )}

            {activeProvider === 'qwen' && (
              <QwenWebPortal
                onOpenExternal={() => handleOpenExternalWebsite('qwen')}
                onSendPromptToChat={(p) => { setViewMode('chat'); handleSendMessage(p); }}
                activeEmail={activeGmailEmail}
                accounts={gmailAccounts}
                onSelectAccount={onSelectGmailAccount}
                onOpenAccountSwitcher={() => setIsGmailModalOpen(true)}
              />
            )}
          </div>
        ) : (

          /* VIEW 2: MULTICHAT ENTERPRISE STREAM & ISOLATED THREADS HISTORY */
          <div className="flex-1 flex h-full w-full overflow-hidden">
            
            {/* Left Sidebar: Threads History */}
            <div className="w-64 sm:w-72 border-r border-slate-800/80 bg-slate-950/60 backdrop-blur-md flex flex-col shrink-0">
              
              {/* User Isolation Badge */}
              {currentUser && (
                <div className="p-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-slate-200 truncate">{currentUser.name}</p>
                      <p className="text-[9px] text-slate-400 truncate font-mono">@{currentUser.username}</p>
                    </div>
                  </div>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${ROLE_METADATA[currentUser.role].badgeClass}`}>
                    {ROLE_METADATA[currentUser.role].label}
                  </span>
                </div>
              )}

              <div className="p-3 border-b border-slate-800 space-y-2">
                <button
                  onClick={handleNewThread}
                  className={`w-full py-2.5 px-4 rounded-xl ${meta.btnAccent} text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer`}
                  id="btn-new-ai-chat"
                >
                  <Plus size={16} />
                  <span>Sesi Obrolan Baru</span>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
                <p className="text-[10px] uppercase font-bold text-slate-400 px-3 py-1 tracking-wider">
                  Riwayat {meta.name}
                </p>
                {activeThreadList.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">
                    Belum ada riwayat sesi. Klik tombol di atas untuk memulai.
                  </div>
                ) : (
                  activeThreadList.map((t) => {
                    const isSel = t.id === activeThreadId;
                    return (
                      <div
                        key={t.id}
                        onClick={() => setActiveThreadId(t.id)}
                        className={`p-3 rounded-xl cursor-pointer transition-all flex items-start justify-between gap-2 group ${
                          isSel ? 'bg-slate-900 border border-slate-800 text-white' : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <MessageSquare size={16} className="mt-0.5 shrink-0 text-blue-400" />
                          <div className="flex-1 min-w-0">
                            <h5 className="text-xs font-bold truncate leading-tight">{t.title}</h5>
                            <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
                              <span className="font-mono">{t.model}</span>
                              <span>•</span>
                              <span>{t.updatedAt}</span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteThread(t.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:text-rose-400 text-slate-400 transition-opacity"
                          title="Hapus Sesi"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Conversation Stream */}
            <div className="flex-1 flex flex-col min-w-0 bg-slate-950 relative">
              
              {/* Header Info */}
              <div className="px-6 py-2.5 border-b border-slate-800/60 bg-slate-900/40 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <BrandIcon name={activeProvider} size={17} />
                  <span className="font-bold text-white">{meta.name}</span>
                  <span className="text-slate-500 font-mono">|</span>
                  <span className="text-slate-400 font-mono">{model}</span>
                </div>

                <div className="flex items-center gap-2.5">
                  <AIAccountBadge
                    activeEmail={activeGmailEmail}
                    accounts={gmailAccounts}
                    onSelectAccount={onSelectGmailAccount}
                    onOpenAddModal={() => setIsGmailModalOpen(true)}
                    variant={activeProvider}
                    serviceName={meta.name}
                  />

                  <button
                    onClick={() => setShowConfigDrawer(!showConfigDrawer)}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
                    title="Konfigurasi Parameter"
                  >
                    <Sliders size={14} />
                  </button>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
                {(!currentThread?.messages || currentThread.messages.length === 0) ? (
                  <div className="max-w-2xl mx-auto py-8 text-center space-y-6 animate-in fade-in">
                    <div className="inline-flex p-4 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl">
                      <BrandIcon name={activeProvider} size={42} />
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                        {meta.name}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                        {meta.tagline}
                      </p>
                      <p className="text-sm font-medium text-slate-300 mt-4">
                        {meta.greeting}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left pt-2">
                      {meta.sampleCards.map((card, idx) => (
                        <div
                          key={idx}
                          onClick={() => handleSendMessage(`${card.title}: ${card.desc}`)}
                          className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-blue-500/50 hover:bg-slate-900 cursor-pointer transition-all group"
                        >
                          <p className="text-xs font-bold text-slate-200 group-hover:text-blue-400 transition-colors">
                            {card.title}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                            {card.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  currentThread.messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                      >
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 shadow ${
                          isUser ? 'bg-blue-600 text-white' : 'bg-slate-900 border border-slate-800 text-blue-400'
                        }`}>
                          {isUser ? (currentUser?.name?.[0] || 'U') : <BrandIcon name={activeProvider} size={18} />}
                        </div>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className={`p-4 rounded-2xl text-xs leading-relaxed ${
                            isUser 
                              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                              : 'bg-slate-900/90 border border-slate-800 text-slate-200 shadow-xl'
                          }`}>
                            <div className="whitespace-pre-wrap font-sans select-text">
                              {msg.content}
                            </div>
                          </div>

                          {!isUser && (
                            <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-400">
                              <button
                                onClick={() => handleCopy(msg.content)}
                                className="p-1 hover:text-white hover:bg-slate-900 rounded transition-colors"
                                title="Salin Pesan"
                              >
                                <Copy size={12} />
                              </button>
                              <button
                                onClick={() => handleDraftInGmail(msg.content, `Laporan AI: ${currentThread.title}`)}
                                className="p-1 hover:text-white hover:bg-slate-900 rounded transition-colors flex items-center gap-1"
                                title="Buka di Gmail"
                              >
                                <Mail size={12} className="text-red-400" />
                                <span>Draft Gmail</span>
                              </button>
                              {onSaveToPrompts && (
                                <button
                                  onClick={() => onSaveToPrompts(currentThread.title, msg.content)}
                                  className="p-1 hover:text-white hover:bg-slate-900 rounded transition-colors flex items-center gap-1"
                                  title="Simpan ke Prompt Library"
                                >
                                  <Library size={12} className="text-indigo-400" />
                                  <span>Simpan Prompt</span>
                                </button>
                              )}
                              <span className="ml-auto font-mono text-[9px] text-slate-500">
                                {msg.model} • {msg.timestamp}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}

                {isGenerating && (
                  <div className="flex gap-3 max-w-3xl mr-auto animate-pulse">
                    <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-blue-400">
                      <BrandIcon name={activeProvider} size={16} className="animate-pulse" />
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
                      {meta.name} sedang memproses jawaban...
                    </div>
                  </div>
                )}
              </div>

              {/* Input Dock */}
              <div className="p-4 border-t border-slate-800/80 bg-slate-950/80">
                <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="max-w-3xl mx-auto flex items-center gap-2">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={`Tanya ${meta.name} atau berikan instruksi operasional...`}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    id="input-ai-prompt"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim() || isGenerating}
                    className={`p-3 rounded-xl ${meta.btnAccent} font-bold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg cursor-pointer shrink-0`}
                    id="btn-send-ai-prompt"
                  >
                    <Send size={16} />
                  </button>
                </form>
              </div>

            </div>

            {/* Config Drawer */}
            {showConfigDrawer && (
              <div className="w-72 border-l border-slate-800 bg-slate-900/95 flex flex-col p-4 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h4 className="text-xs font-bold text-white flex items-center gap-2">
                    <Sliders size={14} className="text-blue-400" />
                    <span>Parameter {meta.name}</span>
                  </h4>
                  <button onClick={() => setShowConfigDrawer(false)} className="text-slate-400 hover:text-white">✕</button>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Model Version</label>
                    <select
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white"
                    >
                      {activeProvider === 'aistudio' && (
                        <>
                          <option value="gemini-3.7-flash">Gemini 3.7 Flash</option>
                          <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
                        </>
                      )}
                      {activeProvider === 'chatgpt' && (
                        <>
                          <option value="gpt-4o">GPT-4o (Omni Primary)</option>
                          <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                          <option value="o1-preview">o1 Reasoning</option>
                        </>
                      )}
                      {activeProvider === 'claude' && (
                        <>
                          <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
                          <option value="claude-3-opus">Claude 3 Opus</option>
                        </>
                      )}
                      {activeProvider === 'dola' && (
                        <option value="dola-assistant-v2">Dola Assistant v2.4</option>
                      )}
                      {activeProvider === 'qwen' && (
                        <>
                          <option value="qwen-2.5-72b">Qwen 2.5 72B Instruct</option>
                          <option value="qwen-max">Qwen-Max Turbo</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] uppercase font-bold text-slate-400 mb-1">
                      <span>Temperature</span>
                      <span className="font-mono text-blue-400">{temperature}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={temperature}
                      onChange={(e) => setTemperature(parseFloat(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">System Instructions</label>
                    <textarea
                      rows={4}
                      value={systemPrompt}
                      onChange={(e) => setSystemPrompt(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </div>
      {/* Global Gmail Account Switcher / Multi-Account Connector Modal */}
      <GmailAccountSwitcherModal
        isOpen={isGmailModalOpen}
        onClose={() => setIsGmailModalOpen(false)}
        activeEmail={activeGmailEmail}
        accounts={gmailAccounts}
        onSelectAccount={onSelectGmailAccount}
        onAddAccount={onAddGmailAccount}
        onRemoveAccount={onRemoveGmailAccount}
      />
    </div>
  );
};
