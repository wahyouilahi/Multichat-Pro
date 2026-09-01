import React, { useState } from 'react';
import { 
  Send, RefreshCw, Sparkles,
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
import { executeAIChat } from '../utils/aiService';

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
  const [viewMode, setViewMode] = useState<'website' | 'chat'>('chat');

  // Sync state whenever parent navigates to a new provider
  React.useEffect(() => {
    const nextProvider = getNormalizedProvider(initialProvider);
    setActiveProvider(nextProvider);
    setViewMode('chat');
    const providerThreads = allThreads.filter(t => getNormalizedProvider(t.provider) === nextProvider);
    const rememberedId = selectedThreadByProvider[nextProvider];
    setActiveThreadId(rememberedId && providerThreads.some(t => t.id === rememberedId) ? rememberedId : (providerThreads[0]?.id || ''));
    if (nextProvider === 'aistudio') setModel('gemini-3.7-flash');
    else if (nextProvider === 'chatgpt') setModel('gpt-4o');
    else if (nextProvider === 'claude') setModel('claude-sonnet-4-6');
    else if (nextProvider === 'dola') setModel('dola-assistant-v2');
    else if (nextProvider === 'qwen') setModel('qwen-2.5-72b');
  }, [initialProvider]);

  const [model, setModel] = useState<string>(() => {
    if (normalizedInitialProvider === 'chatgpt') return 'gpt-4o';
    if (normalizedInitialProvider === 'claude') return 'claude-sonnet-4-6';
    if (normalizedInitialProvider === 'dola') return 'dola-assistant-v2';
    if (normalizedInitialProvider === 'qwen') return 'qwen-2.5-72b';
    return 'gemini-3.7-flash';
  });
  const [temperature, setTemperature] = useState<number>(0.7);
  const [systemPrompt, setSystemPrompt] = useState<string>('You are a helpful AI assistant. Follow the user’s instructions directly, answer in the user’s language, and do not introduce yourself or mention MultiChat Pro unless the user asks.');
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);
  const [showArtifactDrawer, setShowArtifactDrawer] = useState(false);
  const [isGmailModalOpen, setIsGmailModalOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Qwen specific toggles
  const [qwenWebSearch, setQwenWebSearch] = useState(true);
  const [qwenDeepThinking, setQwenDeepThinking] = useState(false);

  const THREADS_STORAGE_KEY = 'multichat_ai_threads_v3';

  // AI history is persistent and independent per provider. External thread state is
  // supported when supplied by the parent; otherwise browser localStorage is used.
  const [localThreads, setLocalThreads] = useState<AIThread[]>(() => {
    try {
      const saved = localStorage.getItem(THREADS_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const usingExternalThreads = typeof onSaveThread === 'function' || typeof onDeleteThread === 'function';
  const allThreads = usingExternalThreads ? threads : localThreads;

  React.useEffect(() => {
    if (!usingExternalThreads) {
      try {
        localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(localThreads));
      } catch (e) {
        console.error('Gagal menyimpan riwayat AI:', e);
      }
    }
  }, [localThreads, usingExternalThreads]);

  const activeThreadList = allThreads
    .filter(t => getNormalizedProvider(t.provider) === getNormalizedProvider(activeProvider))
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));

  const [activeThreadId, setActiveThreadId] = useState<string>('');
  const [selectedThreadByProvider, setSelectedThreadByProvider] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('multichat_ai_selected_threads_v1');
      const parsed = saved ? JSON.parse(saved) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });
  const [generatingThreadIds, setGeneratingThreadIds] = useState<Record<string, boolean>>({});

  React.useEffect(() => {
    try {
      localStorage.setItem('multichat_ai_selected_threads_v1', JSON.stringify(selectedThreadByProvider));
    } catch {}
  }, [selectedThreadByProvider]);

  const currentThread = activeThreadList.find(t => t.id === activeThreadId) || activeThreadList[0];
  const currentThreadIsGenerating = !!(currentThread && generatingThreadIds[currentThread.id]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleProviderChange = (pId: PlatformId) => {
    setActiveProvider(pId);
    setViewMode('chat');
    if (pId === 'aistudio') setModel('gemini-3.7-flash');
    else if (pId === 'chatgpt' || pId === 'chatgpt_1' || pId === 'chatgpt_2') setModel('gpt-4o');
    else if (pId === 'claude' || pId === 'claude_1' || pId === 'claude_2') setModel('claude-sonnet-4-6');
    else if (pId === 'dola') setModel('dola-assistant-v2');
    else if (pId === 'qwen') setModel('qwen-2.5-72b');

    const normalizedId = getNormalizedProvider(pId);
    const providerThreads = allThreads.filter(t => getNormalizedProvider(t.provider) === normalizedId);
    const rememberedId = selectedThreadByProvider[normalizedId];
    setActiveThreadId(
      rememberedId && providerThreads.some(t => t.id === rememberedId)
        ? rememberedId
        : (providerThreads[0]?.id || '')
    );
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
    const textToSend = (customPrompt ?? inputText).trim();
    if (!textToSend) return;

    let targetThread = currentThread;
    if (!targetThread) {
      targetThread = {
        id: `thread_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        userId: currentUser?.id,
        provider: activeProvider,
        title: textToSend.slice(0, 36),
        model,
        systemPrompt,
        temperature,
        messages: [],
        updatedAt: new Date().toISOString()
      };
    }

    if (generatingThreadIds[targetThread.id]) return;

    const history = (targetThread.messages || []).map(m => ({
      role: m.role,
      content: m.content
    }));

    const newUserMsg: AIMessage = {
      id: `msg_u_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      provider: activeProvider,
      model
    };

    const updatedThread: AIThread = {
      ...targetThread,
      title: targetThread.messages.length === 0 ? textToSend.slice(0, 36) : targetThread.title,
      messages: [...(targetThread.messages || []), newUserMsg],
      updatedAt: new Date().toISOString()
    };

    const saveThread = (thread: AIThread) => {
      if (onSaveThread) onSaveThread(thread);
      else setLocalThreads(prev => [thread, ...prev.filter(t => t.id !== thread.id)]);
    };

    saveThread(updatedThread);
    setActiveThreadId(targetThread.id);
    setSelectedThreadByProvider(prev => ({ ...prev, [getNormalizedProvider(activeProvider)]: targetThread!.id }));
    setInputText('');
    setGeneratingThreadIds(prev => ({ ...prev, [targetThread!.id]: true }));

    try {
      const resData = await executeAIChat({
        provider: activeProvider,
        message: textToSend,
        model,
        systemPrompt,
        temperature,
        webSearch: qwenWebSearch,
        deepThinking: qwenDeepThinking,
        history
      });

      const assistantMsg: AIMessage = {
        id: `msg_a_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        role: 'assistant',
        content: resData.text || resData.reply || resData.message,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        provider: activeProvider,
        model: resData.model || model,
        tokenUsage: resData.tokenUsage || { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
        durationMs: resData.durationMs || 0,
        isFallback: resData.isFallback,
        fallbackNote: resData.fallbackNote
      };

      saveThread({
        ...updatedThread,
        messages: [...updatedThread.messages, assistantMsg],
        updatedAt: new Date().toISOString()
      });
    } catch (err: any) {
      const errorText = err?.message || 'Gagal memproses respons AI.';
      const errorMsg: AIMessage = {
        id: `msg_err_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        role: 'assistant',
        content: `⚠️ ${errorText}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        provider: activeProvider,
        model,
        isError: true
      };
      saveThread({
        ...updatedThread,
        messages: [...updatedThread.messages, errorMsg],
        updatedAt: new Date().toISOString()
      });
      triggerToast(errorText);
    } finally {
      setGeneratingThreadIds(prev => {
        const next = { ...prev };
        delete next[targetThread!.id];
        return next;
      });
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
    setSelectedThreadByProvider(prev => ({ ...prev, [getNormalizedProvider(activeProvider)]: newT.id }));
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
      setSelectedThreadByProvider(prev => Object.fromEntries(Object.entries(prev).filter(([, id]) => id !== threadId)));
      if (activeThreadId === threadId) setActiveThreadId('');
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
          tagline: 'Anthropic Claude Sonnet 4.6 Artifacts',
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

      {/* Main Workspace Body (Full Window without artificial browser bar) */}
      <div className="flex-1 flex overflow-hidden relative w-full h-full">
        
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
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${ROLE_METADATA[currentUser.role]?.badgeBg || 'bg-blue-500/20'} ${ROLE_METADATA[currentUser.role]?.badgeText || 'text-blue-300'}`}>
                    {ROLE_METADATA[currentUser.role]?.label || currentUser.role}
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
                        onClick={() => { setActiveThreadId(t.id); setSelectedThreadByProvider(prev => ({ ...prev, [getNormalizedProvider(activeProvider)]: t.id })); setViewMode('chat'); }}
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
                              : msg.isError
                              ? 'bg-rose-950/40 border border-rose-800/80 text-rose-200 shadow-xl'
                              : 'bg-slate-900/90 border border-slate-800 text-slate-200 shadow-xl'
                          }`}>
                            {!isUser && msg.isFallback && msg.fallbackNote && (
                              <div className="mb-2.5 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[10px] text-amber-300 flex items-center gap-1.5 font-medium">
                                <Sparkles size={12} className="shrink-0 text-amber-400" />
                                <span>{msg.fallbackNote}</span>
                              </div>
                            )}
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

                {currentThreadIsGenerating && (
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
                    disabled={!inputText.trim() || currentThreadIsGenerating}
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
                          <option value="claude-sonnet-4-6">Claude Sonnet 4.6</option>
                          <option value="claude-opus-4-8">Claude Opus 4.8</option>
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
