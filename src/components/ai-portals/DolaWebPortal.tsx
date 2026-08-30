import React, { useState } from 'react';
import { 
  Calendar, Clock, Plus, Check, ExternalLink, 
  MessageSquare, Sparkles, Send, CheckCircle2, 
  Share2, RefreshCw, Zap, Bell, ArrowRight, ShieldCheck, Mail
} from 'lucide-react';
import { BrandIcon } from '../common/BrandIcon';
import { AIAccountBadge } from './AIAccountBadge';
import { ConnectedGmailAccount } from '../../types';

interface DolaWebPortalProps {
  onOpenExternal?: () => void;
  onSendPromptToChat?: (text: string) => void;
  activeEmail?: string;
  accounts?: ConnectedGmailAccount[];
  onSelectAccount?: (email: string) => void;
  onOpenAccountSwitcher?: () => void;
}

interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  date: string;
  category: 'work' | 'meeting' | 'maintenance' | 'personal';
  syncedTo: string;
}

export const DolaWebPortal: React.FC<DolaWebPortalProps> = ({
  onOpenExternal,
  onSendPromptToChat,
  activeEmail = 'wahyou.ilahi@gmail.com',
  accounts = [],
  onSelectAccount = () => {},
  onOpenAccountSwitcher = () => {}
}) => {
  const [naturalInput, setNaturalInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([
    {
      id: 'evt_1',
      title: 'Review Operasional CCTV Site Tambang',
      time: '14:00 - 15:30 WITA',
      date: 'Hari Ini (Besok)',
      category: 'meeting',
      syncedTo: `WhatsApp 1 & Google Calendar (${activeEmail})`
    },
    {
      id: 'evt_2',
      title: 'Inspeksi Berkala Solar MPPT Inverter',
      time: '09:00 - 11:00 WITA',
      date: 'Jumat, 4 Sep 2026',
      category: 'maintenance',
      syncedTo: 'Telegram & WhatsApp 2'
    },
    {
      id: 'evt_3',
      title: 'Audit Log Akses & Kredensial MultiChat',
      time: '16:00 - 17:00 WITA',
      date: 'Senin, 7 Sep 2026',
      category: 'work',
      syncedTo: `Google Calendar (${activeEmail})`
    }
  ]);

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!naturalInput.trim()) return;

    setIsProcessing(true);
    setTimeout(() => {
      const newEvt: CalendarEvent = {
        id: `evt_${Date.now()}`,
        title: naturalInput,
        time: '10:00 - 11:00 WITA',
        date: 'Terjadwal Otomatis',
        category: 'work',
        syncedTo: 'Dola AI Sync (WhatsApp & Calendar)'
      };
      setEvents(prev => [newEvt, ...prev]);
      setNaturalInput('');
      setIsProcessing(false);
      setSuccessToast(`Jadwal "${newEvt.title}" berhasil diekstrak & disinkronkan oleh Dola AI!`);
      setTimeout(() => setSuccessToast(null), 4000);
    }, 600);
  };

  const samplePrompts = [
    'Meeting mingguan tim telemetri besok jam 2 siang via WhatsApp group',
    'Ingatkan audit baterai solar panel setiap tanggal 15 pukul 08:30 WITA',
    'Sinkronkan jadwal shift operator mining site B ke Google Calendar',
    'Follow up penawaran CCTV vendor Hikvision hari Kamis jam 10 pagi'
  ];

  return (
    <div className="w-full h-full bg-[#0e0c18] text-slate-100 flex flex-col overflow-y-auto font-sans scrollbar-thin scrollbar-thumb-violet-900/40">
      
      {/* Success Notification */}
      {successToast && (
        <div className="fixed top-20 right-6 z-50 bg-violet-600 text-white font-bold px-4 py-2.5 rounded-2xl text-xs shadow-2xl flex items-center gap-2 border border-violet-400 animate-in fade-in">
          <CheckCircle2 size={16} className="text-white" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Dola Official Website Header */}
      <header className="h-16 border-b border-violet-900/40 bg-[#130f24]/90 backdrop-blur-md px-6 sm:px-10 flex items-center justify-between shrink-0 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 p-0.5 flex items-center justify-center shadow-lg shadow-violet-600/30">
            <div className="w-full h-full bg-[#130f24] rounded-[14px] flex items-center justify-center">
              <BrandIcon name="dola" size={22} />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg text-white tracking-tight">Dola</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
                Official AI Assistant
              </span>
            </div>
            <p className="text-[10px] text-slate-400">Your Universal Calendar & Chat Assistant</p>
          </div>
        </div>

        {/* Website Navigation Links */}
        <div className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
          <span className="text-violet-400 cursor-pointer hover:text-violet-300">Features</span>
          <span className="hover:text-white cursor-pointer transition-colors">WhatsApp Sync</span>
          <span className="hover:text-white cursor-pointer transition-colors">Telegram Sync</span>
          <span className="hover:text-white cursor-pointer transition-colors">Google Calendar</span>
          <span className="hover:text-white cursor-pointer transition-colors">Pricing</span>
        </div>

        {/* Header Action & Account Switcher */}
        <div className="flex items-center gap-2.5">
          {/* Active Logged-in Email Badge with Dropdown Switcher */}
          <AIAccountBadge
            activeEmail={activeEmail}
            accounts={accounts}
            onSelectAccount={onSelectAccount}
            onOpenAddModal={onOpenAccountSwitcher}
            variant="dola"
            serviceName="Dola"
          />

          <button
            onClick={onOpenExternal}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-violet-600/30 transition-all cursor-pointer shrink-0"
          >
            <span>Buka di Dola.ai</span>
            <ExternalLink size={13} />
          </button>
        </div>
      </header>

      {/* Hero Website Banner */}
      <section className="px-6 sm:px-12 py-10 max-w-6xl mx-auto w-full space-y-8">
        
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-medium">
            <Sparkles size={14} className="text-violet-400" />
            <span>AI Penjadwalan Cerdas untuk WhatsApp, Telegram & Kalender</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Ketik atau Bicara dalam Obrolan, <br />
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
              Dola Mengatur Jadwal Anda Otomatis.
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Dola menyinkronkan pesan grup WhatsApp, obrolan Telegram, tiket rapat Berau Coal, serta pengingat pemeliharaan CCTV Solar ke Google Calendar dalam hitungan detik.
          </p>
        </div>

        {/* Interactive Dola Natural Language Parser Box */}
        <div className="bg-[#17122c] border border-violet-800/40 rounded-3xl p-6 shadow-2xl shadow-violet-950/50 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="text-violet-400" size={18} />
              <h3 className="font-bold text-sm text-white">Uji Coba Asisten Dola (Natural Language Input)</h3>
            </div>
            <span className="text-[11px] text-violet-300 font-mono">Bahasa Indonesia / English didukung</span>
          </div>

          <form onSubmit={handleAddEvent} className="space-y-3">
            <div className="relative">
              <input
                type="text"
                value={naturalInput}
                onChange={(e) => setNaturalInput(e.target.value)}
                placeholder="Contoh: Jadwalkan rapat evaluasi solar panel besok jam 2 siang dengan tim tambang..."
                className="w-full bg-[#0d0a1a] border border-violet-800/50 rounded-2xl py-3.5 pl-4 pr-28 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
              <button
                type="submit"
                disabled={isProcessing || !naturalInput.trim()}
                className="absolute right-2 top-2 bottom-2 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                {isProcessing ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                <span>Tambah</span>
              </button>
            </div>
          </form>

          {/* Prompt Suggestion Pills */}
          <div className="space-y-2">
            <p className="text-[11px] text-slate-400 font-semibold">Klik contoh instruksi cepat:</p>
            <div className="flex flex-wrap gap-2">
              {samplePrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => setNaturalInput(p)}
                  className="px-3 py-1.5 rounded-xl bg-[#221a3f] hover:bg-[#2c2252] border border-violet-800/30 text-violet-200 text-xs transition-all cursor-pointer text-left"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Two-Column Grid: Synced Calendar & Integration Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Active Synced Schedule (2 Cols) */}
          <div className="lg:col-span-2 bg-[#17122c] border border-violet-900/30 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-violet-900/30">
              <div className="flex items-center gap-2">
                <Clock className="text-violet-400" size={17} />
                <h3 className="font-bold text-sm text-white">Jadwal & Pengingat Terintegrasi Dola</h3>
              </div>
              <span className="text-[11px] font-semibold text-slate-400">{events.length} Agenda Aktif</span>
            </div>

            <div className="space-y-2.5">
              {events.map((evt) => (
                <div 
                  key={evt.id}
                  className="p-4 rounded-2xl bg-[#0f0b1e] border border-violet-900/40 hover:border-violet-600/50 transition-all flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h4 className="text-xs sm:text-sm font-bold text-white">{evt.title}</h4>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1 text-violet-300 font-medium">
                        <Calendar size={12} />
                        {evt.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {evt.time}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] px-2 py-1 rounded-lg bg-violet-600/20 border border-violet-500/30 text-violet-300 font-bold block">
                      {evt.syncedTo}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dola Channel Connectors (1 Col) */}
          <div className="bg-[#17122c] border border-violet-900/30 rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Zap className="text-amber-400" size={17} />
              <span>Kanal Terhubung Dola</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-[#0f0b1e] border border-violet-900/40 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BrandIcon name="whatsapp" size={20} />
                  <div>
                    <p className="font-bold text-white">WhatsApp Assistant</p>
                    <p className="text-[10px] text-emerald-400 font-semibold">Tersambung via Bot</p>
                  </div>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              <div className="p-3 rounded-2xl bg-[#0f0b1e] border border-violet-900/40 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BrandIcon name="telegram" size={20} />
                  <div>
                    <p className="font-bold text-white">Telegram Channel</p>
                    <p className="text-[10px] text-sky-400 font-semibold">@DolaAssistantBot</p>
                  </div>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
              </div>

              <div className="p-3 rounded-2xl bg-[#0f0b1e] border border-violet-900/40 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-[10px] shrink-0">
                    G
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-white text-xs">Google Calendar</p>
                    <p className="text-[10px] text-slate-300 font-mono truncate">{activeEmail}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={onOpenAccountSwitcher}
                    className="text-[10px] font-bold text-violet-300 hover:text-white px-2 py-0.5 rounded-lg bg-violet-600/20 hover:bg-violet-600/40 border border-violet-500/30 transition-all cursor-pointer"
                  >
                    Ganti
                  </button>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-violet-900/30">
              <button
                onClick={onOpenExternal}
                className="w-full py-2.5 px-3 rounded-xl bg-violet-600/30 hover:bg-violet-600 border border-violet-500/40 text-violet-200 hover:text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Buka Dashboard Dola Lengkap</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

        </div>

      </section>

      {/* Footer Info */}
      <footer className="mt-auto border-t border-violet-900/30 py-4 px-8 text-center text-[11px] text-slate-500 bg-[#0c0a15]">
        Dola Official AI Assistant Integration • MultiChat Pro Enterprise • Hak Cipta app.creator.id@gmail.com
      </footer>
    </div>
  );
};
