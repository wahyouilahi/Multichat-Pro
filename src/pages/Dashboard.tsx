import React, { useState } from 'react';
import { 
  MessageSquare, Users, Zap, TrendingUp, 
  MessageCircle, Send, Globe, Bot, Sparkles, 
  ArrowRight, ShieldCheck, Clock, CheckCircle2,
  Share2, Play, RefreshCw, Layers, Calendar, Cpu,
  Lock
} from 'lucide-react';
import { IntegrationAccount, Conversation, PlatformId, AppUser } from '../types';
import { ROLE_METADATA } from '../utils/rbac';

interface DashboardProps {
  integrations: IntegrationAccount[];
  conversations: Conversation[];
  onNavigate: (route: string, platformId?: PlatformId) => void;
  onOpenQuickCompare: (promptText: string) => void;
  currentUser?: AppUser;
}

export const Dashboard: React.FC<DashboardProps> = ({
  integrations = [],
  conversations = [],
  onNavigate,
  onOpenQuickCompare,
  currentUser
}) => {
  const [quickPrompt, setQuickPrompt] = useState('');

  const totalUnread = (conversations || []).reduce((acc, c) => acc + (c?.unreadCount || 0), 0);
  const totalConversations = (conversations || []).length;
  const connectedAccountsCount = (integrations || []).filter(i => i && i.status === 'connected').length;

  const getPlatformIcon = (iconType: string) => {
    switch (iconType) {
      case 'whatsapp': return <MessageCircle className="text-emerald-400" size={20} />;
      case 'telegram': return <Send className="text-sky-400" size={20} />;
      case 'messenger': return <Globe className="text-indigo-400" size={20} />;
      case 'openai': return <Bot className="text-teal-400" size={20} />;
      case 'anthropic': return <Zap className="text-amber-400" size={20} />;
      case 'dola': return <Calendar className="text-violet-400" size={20} />;
      case 'qwen': return <Cpu className="text-fuchsia-400" size={20} />;
      default: return <Sparkles className="text-blue-400" size={20} />;
    }
  };

  const handleQuickBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    onOpenQuickCompare(quickPrompt);
  };

  return (
    <div className="w-full h-full overflow-y-auto p-4 sm:p-6 md:p-8 select-none" id="dashboard-page-container">
      <div className="max-w-7xl mx-auto space-y-8 pb-24">
      
      {/* Welcome Banner with User Profile & Isolation Status */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 p-6 md:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                MultiChat Pro Multi-Channel AI Gateway Online
              </div>

              {currentUser && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                  <Lock size={12} />
                  <span>Isolasi Chat Privat Aktif (@{currentUser.username})</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                Selamat Datang, {currentUser?.name || 'Wahyu Ilahi'}
              </h1>
              {currentUser && (
                <span className={`text-xs px-2.5 py-1 rounded-lg font-extrabold shadow-sm ${ROLE_METADATA[currentUser.role].badgeClass}`}>
                  {ROLE_METADATA[currentUser.role].label}
                </span>
              )}
            </div>

            <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
              Ruang kerja terpadu mengelola <strong className="text-slate-200">2 WhatsApp instance</strong>, <strong className="text-slate-200">Telegram Bot</strong>, <strong className="text-slate-200">Messenger</strong>, dan <strong className="text-slate-200">5 Mesin AI</strong> (ChatGPT, Claude, Google AI Studio, IA Dola, IA Qwen). Seluruh riwayat obrolan dan komputasi diisolasi khusus untuk akun Anda.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => onNavigate('ai_compare')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
              id="dash-btn-ai-compare"
            >
              <Sparkles size={16} />
              AI Compare Mode
            </button>
            <button
              onClick={() => onNavigate('inbox')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs flex items-center gap-2 border border-slate-700 transition-all cursor-pointer"
              id="dash-btn-open-inbox"
            >
              <MessageSquare size={16} />
              Buka Unified Inbox
            </button>
          </div>
        </div>

        {/* Ambient decorative lighting */}
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -top-20 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Top 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Messages */}
        <div className="bg-slate-900/90 border border-slate-800/80 p-5 rounded-2xl shadow-sm hover:border-slate-700 transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                Obrolan Anda
              </p>
              <h3 className="text-2xl font-bold text-white mt-1.5">
                {totalConversations} Obrolan Aktif
              </h3>
            </div>
            <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
              <MessageSquare size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-emerald-400 font-medium">
            <ShieldCheck size={14} className="mr-1.5" />
            <span>Terisolasi privat khusus akun Anda</span>
          </div>
        </div>

        {/* Unread Messages */}
        <div className="bg-slate-900/90 border border-slate-800/80 p-5 rounded-2xl shadow-sm hover:border-slate-700 transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                Pesan Belum Dibaca
              </p>
              <h3 className="text-2xl font-bold text-white mt-1.5 flex items-center gap-2">
                {totalUnread} Baru
                {totalUnread > 0 && (
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                )}
              </h3>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
              <Users size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-slate-400 font-medium">
            <span>Dari saluran WhatsApp & Telegram</span>
          </div>
        </div>

        {/* Connected Accounts */}
        <div className="bg-slate-900/90 border border-slate-800/80 p-5 rounded-2xl shadow-sm hover:border-slate-700 transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                Akun Terintegrasi
              </p>
              <h3 className="text-2xl font-bold text-emerald-400 mt-1.5">
                {connectedAccountsCount} / {integrations.length} Live
              </h3>
            </div>
            <div className="p-3 bg-teal-500/10 text-teal-400 rounded-xl border border-teal-500/20">
              <ShieldCheck size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-emerald-400 font-medium">
            <CheckCircle2 size={14} className="mr-1.5" />
            <span>Enkripsi SSL & Token Gateway Siap</span>
          </div>
        </div>

        {/* AI Requests & Avg Speed */}
        <div className="bg-slate-900/90 border border-slate-800/80 p-5 rounded-2xl shadow-sm hover:border-slate-700 transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                Inferensi AI
              </p>
              <h3 className="text-2xl font-bold text-white mt-1.5">
                5 Engine <span className="text-xs text-slate-400 font-normal">Aktif</span>
              </h3>
            </div>
            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
              <Zap size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-purple-300 font-medium">
            <Clock size={14} className="mr-1.5" />
            <span>Respon paralel rata-rata ~1.1s</span>
          </div>
        </div>

      </div>

      {/* Quick Access Cards (All 9 Integrated Services) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Saluran Gateway & Hub Kecerdasan Buatan</h2>
            <p className="text-xs text-slate-400">Akses langsung ke seluruh kanal komunikasi dan model AI</p>
          </div>
          <button 
            onClick={() => onNavigate('integrations')}
            className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 cursor-pointer"
          >
            <span>Kelola Integrasi (9 Saluran)</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {integrations.map((item) => (
            <div 
              key={item.id}
              onClick={() => {
                if (item.category === 'communication') {
                  onNavigate('inbox', item.id);
                } else {
                  onNavigate('ai_workspace', item.id);
                }
              }}
              className="bg-slate-900/90 border border-slate-800/80 hover:border-slate-700 p-4 rounded-2xl transition-all cursor-pointer group flex flex-col justify-between shadow-sm hover:shadow-md"
              id={`quick-card-${item.id}`}
            >
              <div>
                <div className="flex justify-between items-center mb-3">
                  <div className="p-2.5 bg-slate-800/80 rounded-xl group-hover:bg-slate-700/80 transition-colors">
                    {getPlatformIcon(item.iconType)}
                  </div>
                  {item.unreadCount && item.unreadCount > 0 ? (
                    <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                      {item.unreadCount} Baru
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-mono">
                      {item.category === 'ai' ? 'AI' : 'Chat'}
                    </span>
                  )}
                </div>

                <h4 className="text-white text-xs font-bold truncate group-hover:text-blue-400 transition-colors">
                  {item.name}
                </h4>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  {item.accountLabel}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${
                    item.status === 'connected' ? 'bg-emerald-500' :
                    item.status === 'connecting' ? 'bg-amber-400' : 'bg-rose-500'
                  }`} />
                  <span className="text-[10px] text-slate-400 capitalize font-medium">
                    {item.status}
                  </span>
                </div>
                <span className="text-[11px] text-blue-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                  Buka →
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2-Column Split: Quick Multi-AI Prompt Launcher & Recent Conversations Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left (7 Cols): Multi-AI Quick Broadcast Box */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Broadcast Prompt ke Multi-AI</h3>
                  <p className="text-xs text-slate-400">Tanyakan ke ChatGPT, Claude, Gemini, Dola, dan Qwen secara simultan</p>
                </div>
              </div>
              <span className="text-[10px] bg-purple-500/10 text-purple-300 px-2 py-0.5 rounded-full font-medium border border-purple-500/20">
                Eksekusi Paralel
              </span>
            </div>

            <form onSubmit={handleQuickBroadcast} className="space-y-3">
              <textarea
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder="Ketik pertanyaan teknis atau prompt (contoh: 'Jelaskan spesifikasi sistem CCTV mandiri energi menggunakan solar panel 200Wp dan baterai LiFePO4 24V')..."
                className="w-full h-28 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all resize-none shadow-inner"
                id="dash-quick-prompt-input"
              />

              {/* Sample Quick Prompts Pills */}
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-[11px] text-slate-400 font-medium">Contoh Cepat:</span>
                <button
                  type="button"
                  onClick={() => setQuickPrompt('Jelaskan spesifikasi teknis dan perhitungan daya sistem CCTV solar panel 8 kamera 24/7.')}
                  className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
                >
                  ⚡ CCTV Solar 24/7
                </button>
                <button
                  type="button"
                  onClick={() => setQuickPrompt('Buatkan template quotation surat penawaran enterprise MultiChat Pro multi-channel.')}
                  className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
                >
                  📄 Proposal Penawaran
                </button>
                <button
                  type="button"
                  onClick={() => setQuickPrompt('Review keamanan kode backend Express & TypeScript terhadap kebocoran API Key.')}
                  className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
                >
                  🔒 Audit Keamanan
                </button>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="submit"
                  disabled={!quickPrompt.trim()}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                  id="dash-btn-submit-quick-compare"
                >
                  <Sparkles size={16} />
                  Bandingkan di AI Compare Mode
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right (5 Cols): Recent Messages from Unified Channels for this User */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MessageSquare size={16} className="text-blue-400" />
                Obrolan Terbaru Akun Anda
              </h3>
              <button
                onClick={() => onNavigate('inbox')}
                className="text-[11px] text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
              >
                Lihat Semua ({conversations.length}) →
              </button>
            </div>

            <div className="space-y-3">
              {conversations.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-950/40 rounded-2xl border border-slate-800/50">
                  <Lock size={18} className="mx-auto mb-2 text-slate-500" />
                  Belum ada obrolan di akun Anda. Riwayat percakapan pengguna lain tidak ditampilkan demi privasi data.
                </div>
              ) : (
                conversations.slice(0, 4).map((c) => (
                  <div 
                    key={c.id}
                    onClick={() => onNavigate('inbox', c.platform)}
                    className="p-3 bg-slate-950/60 hover:bg-slate-800/60 border border-slate-800/60 rounded-xl cursor-pointer transition-all flex items-start gap-3"
                  >
                    <div className="relative shrink-0">
                      <img 
                        src={c.contactAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
                        alt={c.contactName} 
                        className="w-9 h-9 rounded-full object-cover border border-slate-700"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <h4 className="text-xs font-bold text-white truncate">{c.contactName}</h4>
                        <span className="text-[10px] text-slate-400">{c.lastMessageTimestamp}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 truncate">{c.lastMessage}</p>
                    </div>
                    {c.unreadCount > 0 && (
                      <span className="w-4 h-4 bg-emerald-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shrink-0">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span>Privasi Multi-User Terisolasi</span>
            </span>
            <button
              onClick={() => onNavigate('inbox')}
              className="text-blue-400 hover:text-blue-300 font-semibold cursor-pointer"
            >
              Buka Pesan →
            </button>
          </div>
        </div>

      </div>

    </div>
  </div>
  );
};
