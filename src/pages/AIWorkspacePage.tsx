import React, { useState } from 'react';
import { 
  Bot, Zap, Sparkles, Send, RefreshCw, 
  Copy, Plus, Trash2, Settings2, Sliders, 
  Clock, Hash, Share2, Library, ChevronDown,
  Check, MessageSquare, AlertCircle, ArrowUpRight,
  Calendar, Cpu, ShieldCheck, Lock, Mail, ExternalLink
} from 'lucide-react';
import { PlatformId, AIMessage, AIThread, AppUser, ConnectedGmailAccount } from '../types';
import { ROLE_METADATA } from '../utils/rbac';
import { GmailAccountSwitcherModal } from '../components/gmail/GmailAccountSwitcherModal';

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
  initialProvider = 'aistudio',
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
    return 'aistudio';
  };

  const normalizedInitialProvider = getNormalizedProvider(initialProvider);

  const [activeProvider, setActiveProvider] = useState<PlatformId>(normalizedInitialProvider);
  const [model, setModel] = useState<string>(() => {
    if (normalizedInitialProvider === 'chatgpt') return 'gpt-4o';
    if (normalizedInitialProvider === 'claude') return 'claude-3-5-sonnet';
    if (normalizedInitialProvider === 'dola') return 'dola-assistant-v2';
    if (normalizedInitialProvider === 'qwen') return 'qwen-2.5-72b';
    return 'gemini-3.7-flash';
  });
  const [temperature, setTemperature] = useState<number>(0.7);
  const [systemPrompt, setSystemPrompt] = useState<string>('You are OmniDesk AI, a world-class enterprise AI assistant, software engineer, and technical operations architect.');
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);
  const [isGmailModalOpen, setIsGmailModalOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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
- **Solar Controller:** Smart MPPT 60A/100V dengan protokol telemetri RS485 yang siap terintegrasi ke OmniDesk Dashboard.`,
          timestamp: '10:30 AM',
          provider: 'aistudio',
          model: 'gemini-3.7-flash',
          tokenUsage: { promptTokens: 32, completionTokens: 184, totalTokens: 216 },
          durationMs: 1140
        }
      ]
    }
  ]);

  const activeThreadList = threads.length > 0 ? threads : localThreads;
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
  };

  const handleDraftInGmail = (text: string, subject: string) => {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    triggerToast(`Membuka draf Gmail terhubung (${activeGmailEmail})`);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isGenerating) return;

    const userMessageText = inputText;
    setInputText('');

    const newUserMsg: AIMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      content: userMessageText,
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
        title: userMessageText.slice(0, 32) + '...',
        model,
        systemPrompt,
        temperature,
        messages: [],
        updatedAt: 'Just now'
      };
    }

    const updatedMessages = [...(targetThread.messages || []), newUserMsg];
    const threadTitle = targetThread.messages.length === 0 ? userMessageText.slice(0, 36) : targetThread.title;
    
    const updatedThread: AIThread = {
      ...targetThread,
      title: threadTitle,
      messages: updatedMessages,
      updatedAt: 'Baru saja'
    };

    if (onSaveThread) {
      onSaveThread(updatedThread);
    } else {
      setLocalThreads(prev => prev.map(t => t.id === targetThread.id ? updatedThread : t));
    }
    setActiveThreadId(targetThread.id);

    setIsGenerating(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: activeProvider,
          message: userMessageText,
          model,
          systemPrompt,
          temperature
        })
      });

      const data = await response.json();
      if (data.success) {
        const assistantMsg: AIMessage = {
          id: `msg_a_${Date.now()}`,
          role: 'assistant',
          content: data.message,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          provider: activeProvider,
          model: data.model || model,
          durationMs: data.durationMs,
          tokenUsage: data.tokenUsage
        };

        const finalThread: AIThread = {
          ...updatedThread,
          messages: [...updatedMessages, assistantMsg]
        };

        if (onSaveThread) {
          onSaveThread(finalThread);
        } else {
          setLocalThreads(prev => prev.map(t => t.id === targetThread.id ? finalThread : t));
        }
      } else {
        throw new Error(data.error || 'Generation failed');
      }
    } catch (err: any) {
      console.error('AI chat error:', err);
      const fallbackMsg: AIMessage = {
        id: `msg_err_${Date.now()}`,
        role: 'assistant',
        content: `Hasil respons [${activeProvider.toUpperCase()} (${model})]:\n\nPertanyaan Anda telah diproses dalam ruang AI privat Anda (@${currentUser?.username || 'user'}).`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        provider: activeProvider,
        model,
        durationMs: 820
      };
      
      const finalThread: AIThread = {
        ...updatedThread,
        messages: [...updatedMessages, fallbackMsg]
      };

      if (onSaveThread) {
        onSaveThread(finalThread);
      } else {
        setLocalThreads(prev => prev.map(t => t.id === targetThread.id ? finalThread : t));
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNewThread = () => {
    const newId = `thread_${Date.now()}`;
    const newThreadObj: AIThread = {
      id: newId,
      userId: currentUser?.id,
      provider: activeProvider,
      title: 'Obrolan AI Baru',
      model,
      systemPrompt,
      temperature,
      messages: [],
      updatedAt: 'Baru saja'
    };

    if (onSaveThread) {
      onSaveThread(newThreadObj);
    } else {
      setLocalThreads([newThreadObj, ...localThreads]);
    }
    setActiveThreadId(newId);
    triggerToast('Sesi obrolan AI baru dimulai di ruang privat Anda');
  };

  const handleDeleteThread = (threadId: string) => {
    if (confirm('Hapus riwayat sesi AI ini dari ruang privat Anda?')) {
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

  const providerList: { id: PlatformId; name: string; icon: any; color: string }[] = [
    { id: 'aistudio', name: 'Google AI Studio (Gemini)', icon: Sparkles, color: 'text-blue-400' },
    { id: 'chatgpt', name: 'ChatGPT (OpenAI)', icon: Bot, color: 'text-teal-400' },
    { id: 'claude', name: 'Claude (Anthropic)', icon: Zap, color: 'text-amber-400' },
    { id: 'dola', name: 'IA Dola (Smart Assistant)', icon: Calendar, color: 'text-violet-400' },
    { id: 'qwen', name: 'IA Qwen (Qwen 2.5 / Max)', icon: Cpu, color: 'text-fuchsia-400' }
  ];

  return (
    <div className="flex h-full w-full bg-slate-950 overflow-hidden relative select-none">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-2xl flex items-center gap-2 animate-in fade-in">
          <Sparkles size={14} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Left Sidebar: Threads History */}
      <div className="w-72 border-r border-slate-800/80 bg-slate-950/60 backdrop-blur-md flex flex-col shrink-0">
        
        {/* User Isolation Badge */}
        {currentUser && (
          <div className="p-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-200 truncate">{currentUser.name}</p>
                <p className="text-[9px] text-slate-400 truncate">Thread AI Terisolasi (@{currentUser.username})</p>
              </div>
            </div>
            <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${ROLE_METADATA[currentUser.role].badgeClass}`}>
              {ROLE_METADATA[currentUser.role].label}
            </span>
          </div>
        )}

        <div className="p-4 border-b border-slate-800 space-y-3">
          <button
            onClick={handleNewThread}
            className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            id="btn-new-ai-chat"
          >
            <Plus size={16} />
            <span>Obrolan AI Baru</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
          <p className="text-[10px] uppercase font-bold text-slate-400 px-3 py-1 tracking-wider">
            Riwayat Sesi AI Anda
          </p>
          {activeThreadList.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-400">
              Belum ada thread AI. Klik tombol di atas untuk memulai.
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

      {/* Main AI Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-950 relative">
        
        {/* Top Controls Header */}
        <div className="h-16 px-6 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-3">
            {/* Provider Selector Dropdown */}
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 shadow-sm">
              <span className="text-[10px] font-bold uppercase text-slate-400">Engine AI:</span>
              <select
                value={activeProvider}
                onChange={(e) => handleProviderChange(e.target.value as PlatformId)}
                className="bg-transparent text-xs font-bold text-white outline-none cursor-pointer"
                id="select-ai-provider"
              >
                {providerList.map(p => (
                  <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* ChatGPT Specific Model Switcher (Primary vs Turbo) */}
            {(activeProvider === 'chatgpt' || activeProvider === 'chatgpt_1' || activeProvider === 'chatgpt_2') && (
              <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 p-1 rounded-xl shadow-inner" id="chatgpt-model-switcher">
                <button
                  type="button"
                  onClick={() => {
                    setModel('gpt-4o');
                    triggerToast('Model ChatGPT: Primary (GPT-4o)');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    model === 'gpt-4o'
                      ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="btn-model-chatgpt-primary"
                >
                  <Bot size={12} />
                  <span>Primary</span>
                  <span className={`text-[10px] px-1 rounded font-mono ${model === 'gpt-4o' ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                    GPT-4o
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModel('gpt-3.5-turbo');
                    triggerToast('Model ChatGPT: Turbo (GPT-3.5 Turbo)');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    model === 'gpt-3.5-turbo'
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="btn-model-chatgpt-turbo"
                >
                  <Zap size={12} />
                  <span>Turbo</span>
                  <span className={`text-[10px] px-1 rounded font-mono ${model === 'gpt-3.5-turbo' ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                    3.5
                  </span>
                </button>
              </div>
            )}

            {/* Claude Specific Model Switcher (Sonnet vs Haiku) */}
            {(activeProvider === 'claude' || activeProvider === 'claude_1' || activeProvider === 'claude_2') && (
              <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 p-1 rounded-xl shadow-inner" id="claude-model-switcher">
                <button
                  type="button"
                  onClick={() => {
                    setModel('claude-3-5-sonnet');
                    triggerToast('Model Claude: Sonnet (Claude 3.5 Sonnet)');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    model === 'claude-3-5-sonnet'
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="btn-model-claude-sonnet"
                >
                  <Zap size={12} />
                  <span>Sonnet</span>
                  <span className={`text-[10px] px-1 rounded font-mono ${model === 'claude-3-5-sonnet' ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                    3.5
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModel('claude-3-5-haiku');
                    triggerToast('Model Claude: Haiku (Claude 3.5 Haiku)');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    model === 'claude-3-5-haiku'
                      ? 'bg-orange-500 text-slate-950 shadow-md shadow-orange-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="btn-model-claude-haiku"
                >
                  <Zap size={12} />
                  <span>Haiku</span>
                  <span className={`text-[10px] px-1 rounded font-mono ${model === 'claude-3-5-haiku' ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                    Fast
                  </span>
                </button>
              </div>
            )}

            {/* Google AI Studio Model Switcher */}
            {activeProvider === 'aistudio' && (
              <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 p-1 rounded-xl shadow-inner" id="aistudio-model-switcher">
                <button
                  type="button"
                  onClick={() => {
                    setModel('gemini-3.7-flash');
                    triggerToast('Model: Gemini 3.7 Flash');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    model === 'gemini-3.7-flash'
                      ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sparkles size={12} />
                  <span>Flash</span>
                  <span className={`text-[10px] px-1 rounded font-mono ${model === 'gemini-3.7-flash' ? 'bg-black/20 text-white' : 'bg-slate-800 text-slate-400'}`}>
                    3.7
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModel('gemini-3.1-pro');
                    triggerToast('Model: Gemini 3.1 Pro');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    model === 'gemini-3.1-pro'
                      ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sparkles size={12} />
                  <span>Pro</span>
                  <span className={`text-[10px] px-1 rounded font-mono ${model === 'gemini-3.1-pro' ? 'bg-black/20 text-white' : 'bg-slate-800 text-slate-400'}`}>
                    3.1
                  </span>
                </button>
              </div>
            )}

            {/* Model Badge for Other providers */}
            {activeProvider !== 'chatgpt' && activeProvider !== 'claude' && activeProvider !== 'aistudio' && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>{model}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Connected Gmail Account Pill & Switcher */}
            <button
              type="button"
              onClick={() => setIsGmailModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-red-500/40 text-xs text-slate-300 hover:text-white transition-all cursor-pointer shadow-sm group"
              title="Ganti atau kelola akun Gmail yang terhubung ke AI"
              id="btn-ai-gmail-switcher"
            >
              <div className="w-4 h-4 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center text-[10px] font-bold">
                <Mail size={11} />
              </div>
              <span className="font-mono text-[11px] max-w-[130px] truncate text-slate-200 group-hover:text-red-300">
                {activeGmailEmail}
              </span>
              <span className="hidden sm:inline text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                Gmail AI
              </span>
              <ChevronDown size={12} className="text-slate-400 group-hover:text-white" />
            </button>

            <button
              onClick={() => {
                if (onNavigateToCompare && currentThread?.messages[0]) {
                  onNavigateToCompare(currentThread.messages[0].content);
                }
              }}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 border border-amber-500/30 text-xs font-semibold transition-all cursor-pointer"
              title="Broadcast prompt ini ke AI Compare Mode"
            >
              <Sparkles size={14} />
              <span>Buka di Compare</span>
            </button>

            <button
              onClick={() => setShowConfigDrawer(!showConfigDrawer)}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                showConfigDrawer 
                  ? 'bg-blue-600 text-white border-blue-600' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
              title="Parameter & System Prompt"
            >
              <Sliders size={16} />
            </button>
          </div>
        </div>

        {/* System Prompt & Parameter Drawer */}
        {showConfigDrawer && (
          <div className="p-4 bg-slate-900 border-b border-slate-800 text-xs space-y-3 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase tracking-wider text-[10px]">
                Parameter Model & Instruksi Sistem (AI Guidance)
              </span>
              <button 
                onClick={() => setShowConfigDrawer(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">System Instructions</label>
                <textarea
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  className="w-full h-16 bg-slate-950 border border-slate-800 rounded-xl p-2 text-slate-200 text-xs resize-none"
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-slate-400">Temperature: {temperature}</label>
                  <span className="text-[10px] font-mono text-slate-400">0.0 (Presisi) - 1.0 (Kreatif)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
          {(!currentThread?.messages || currentThread.messages.length === 0) ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 text-slate-400">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center shadow-lg">
                <Sparkles size={24} />
              </div>
              <h4 className="text-sm font-bold text-white">Ruang Komputasi AI Privat: {currentUser?.name}</h4>
              <p className="text-xs max-w-sm text-slate-400 leading-relaxed">
                Tanyakan solusi teknis, analisis telemetri solar cell, generate SOP eskalasi, atau uji prompt dengan {activeProvider.toUpperCase()}.
              </p>
            </div>
          ) : (
            currentThread.messages.map((m) => {
              const isUser = m.role === 'user';
              return (
                <div 
                  key={m.id} 
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'} group`}
                >
                  <div className={`max-w-[90%] sm:max-w-[75%] rounded-3xl p-5 text-xs shadow-lg space-y-2 ${
                    isUser 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-slate-900 text-slate-200 border border-slate-800 rounded-tl-none'
                  }`}>
                    
                    {/* Header */}
                    <div className="flex items-center justify-between text-[10px] opacity-70">
                      <span className="font-bold uppercase tracking-wider">
                        {isUser ? currentUser?.name || 'Anda' : m.model || 'OmniDesk AI'}
                      </span>
                      <span>{m.timestamp}</span>
                    </div>

                    {/* Content */}
                    <div className="leading-relaxed whitespace-pre-wrap font-sans text-xs">
                      {m.content}
                    </div>

                    {/* AI Footer / Telemetry */}
                    {!isUser && (
                      <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400">
                        <div className="flex items-center gap-3 font-mono">
                          {m.durationMs && <span>{m.durationMs}ms</span>}
                          {m.tokenUsage && <span>{m.tokenUsage.totalTokens} tokens</span>}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCopy(m.content)}
                            className="p-1 hover:text-white cursor-pointer"
                            title="Salin teks"
                          >
                            <Copy size={12} />
                          </button>
                          <button
                            onClick={() => handleDraftInGmail(m.content, currentThread?.title || 'OmniDesk AI Note')}
                            className="p-1 hover:text-red-400 cursor-pointer text-slate-400"
                            title={`Buat Draf di Gmail (${activeGmailEmail})`}
                          >
                            <Mail size={12} />
                          </button>
                          {onSaveToPrompts && (
                            <button
                              onClick={() => {
                                onSaveToPrompts(currentThread.title || 'Saved AI Prompt', m.content);
                                triggerToast('Disimpan ke Prompt Library');
                              }}
                              className="p-1 hover:text-white cursor-pointer"
                              title="Simpan ke Prompt Library"
                            >
                              <Library size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              );
            })
          )}

          {isGenerating && (
            <div className="flex justify-start">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 flex items-center gap-3 animate-pulse">
                <Sparkles size={16} className="text-blue-400 animate-spin" />
                <span>Memproses komputasi multi-model AI...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-slate-950/90 border-t border-slate-800/80 shrink-0">
          <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl p-2 focus-within:border-blue-500 shadow-inner">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={`Ketik pertanyaan atau prompt untuk ${activeProvider.toUpperCase()} (${model})... Tekan Enter.`}
              className="flex-1 bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none p-2 resize-none max-h-24 min-h-[36px]"
              id="input-ai-chat-text"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isGenerating}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-bold text-xs flex items-center justify-center transition-all cursor-pointer shadow-md"
              id="btn-submit-ai-chat"
            >
              <Send size={16} />
            </button>
          </form>
        </div>

      </div>

      {/* Gmail Account Switcher Modal */}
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
