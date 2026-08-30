import React, { useState, useRef, useEffect } from 'react';
import { 
  Mail, ChevronDown, Check, Plus, ShieldCheck, 
  Sparkles, ExternalLink, RefreshCw, UserCheck
} from 'lucide-react';
import { ConnectedGmailAccount } from '../../types';

interface AIAccountBadgeProps {
  activeEmail: string;
  accounts?: ConnectedGmailAccount[];
  onSelectAccount?: (email: string) => void;
  onOpenAddModal?: () => void;
  variant?: 'dola' | 'aistudio' | 'chatgpt' | 'claude' | 'qwen' | 'default';
  serviceName?: string;
  className?: string;
}

export const AIAccountBadge: React.FC<AIAccountBadgeProps> = ({
  activeEmail,
  accounts = [],
  onSelectAccount = (_email: string) => {},
  onOpenAddModal = () => {},
  variant = 'default',
  serviceName,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Theme styling based on AI Portal variant
  const getVariantStyles = () => {
    switch (variant) {
      case 'dola':
        return {
          pill: 'bg-violet-950/70 border-violet-700/50 hover:border-violet-500 text-violet-200 hover:bg-violet-900/80',
          badge: 'bg-violet-600 text-white',
          dropdown: 'bg-[#18122e] border-violet-800/60 shadow-violet-950/70',
          itemHover: 'hover:bg-violet-900/50',
          activeItem: 'bg-violet-600/25 text-violet-200 border-violet-500/40',
          btnPrimary: 'bg-violet-600 hover:bg-violet-500 text-white',
          dot: 'bg-emerald-400 shadow-emerald-500/50',
          tag: 'Dola Sync ID'
        };
      case 'aistudio':
        return {
          pill: 'bg-blue-950/70 border-blue-700/50 hover:border-blue-500 text-blue-200 hover:bg-blue-900/80',
          badge: 'bg-blue-600 text-white',
          dropdown: 'bg-[#0f172a] border-blue-800/60 shadow-blue-950/70',
          itemHover: 'hover:bg-blue-900/50',
          activeItem: 'bg-blue-600/25 text-blue-200 border-blue-500/40',
          btnPrimary: 'bg-blue-600 hover:bg-blue-500 text-white',
          dot: 'bg-emerald-400 shadow-emerald-500/50',
          tag: 'Google AI Identity'
        };
      case 'chatgpt':
        return {
          pill: 'bg-[#2a2a2a] border-[#444] hover:border-emerald-500/60 text-emerald-200 hover:bg-[#333]',
          badge: 'bg-emerald-600 text-white',
          dropdown: 'bg-[#1e1e1e] border-[#383838] shadow-black/80',
          itemHover: 'hover:bg-[#2c2c2c]',
          activeItem: 'bg-emerald-600/20 text-emerald-200 border-emerald-500/40',
          btnPrimary: 'bg-emerald-600 hover:bg-emerald-500 text-white',
          dot: 'bg-emerald-400 shadow-emerald-500/50',
          tag: 'OpenAI Account'
        };
      case 'claude':
        return {
          pill: 'bg-[#292524] border-stone-700 hover:border-amber-500/60 text-amber-200 hover:bg-[#34302d]',
          badge: 'bg-amber-600 text-white',
          dropdown: 'bg-[#1c1917] border-stone-700 shadow-black/80',
          itemHover: 'hover:bg-[#292524]',
          activeItem: 'bg-amber-600/25 text-amber-200 border-amber-500/40',
          btnPrimary: 'bg-amber-600 hover:bg-amber-500 text-white',
          dot: 'bg-emerald-400 shadow-emerald-500/50',
          tag: 'Anthropic Workspace'
        };
      case 'qwen':
        return {
          pill: 'bg-[#261e40] border-fuchsia-800/40 hover:border-fuchsia-500/60 text-fuchsia-200 hover:bg-[#312652]',
          badge: 'bg-fuchsia-600 text-white',
          dropdown: 'bg-[#1a142c] border-fuchsia-800/50 shadow-black/80',
          itemHover: 'hover:bg-[#291f47]',
          activeItem: 'bg-fuchsia-600/25 text-fuchsia-200 border-fuchsia-500/40',
          btnPrimary: 'bg-fuchsia-600 hover:bg-fuchsia-500 text-white',
          dot: 'bg-emerald-400 shadow-emerald-500/50',
          tag: 'Alibaba Cloud ID'
        };
      default:
        return {
          pill: 'bg-slate-900/90 border-slate-800 hover:border-slate-700 text-slate-200 hover:bg-slate-800/80',
          badge: 'bg-blue-600 text-white',
          dropdown: 'bg-slate-900 border-slate-800 shadow-2xl',
          itemHover: 'hover:bg-slate-800/60',
          activeItem: 'bg-blue-600/20 text-blue-300 border-blue-500/40',
          btnPrimary: 'bg-blue-600 hover:bg-blue-500 text-white',
          dot: 'bg-emerald-400 shadow-emerald-500/50',
          tag: 'Connected Email'
        };
    }
  };

  const styles = getVariantStyles();

  // Extract clean initial or avatar letter
  const getInitial = (emailStr: string) => {
    if (!emailStr) return 'U';
    return emailStr.trim()[0].toUpperCase();
  };

  // Ensure default fallback list of accounts if empty
  const effectiveAccounts: ConnectedGmailAccount[] = accounts.length > 0 ? accounts : [
    {
      id: 'acc_default_1',
      email: activeEmail || 'wahyou.ilahi@gmail.com',
      label: 'Primary Operations (Google Workspace)',
      isDefault: true,
      authStatus: 'connected',
      connectedServices: ['AI Studio', 'Dola', 'ChatGPT', 'Claude', 'Qwen'],
      lastSynced: 'Realtime'
    },
    {
      id: 'acc_default_2',
      email: 'wahyu.ilahi@beraucoal.co.id',
      label: 'Berau Coal Enterprise Domain',
      isDefault: false,
      authStatus: 'connected',
      connectedServices: ['AI Studio', 'Dola', 'ChatGPT'],
      lastSynced: '5m ago'
    },
    {
      id: 'acc_default_3',
      email: 'app.creator.id@gmail.com',
      label: 'MultiChat Developer Account',
      isDefault: false,
      authStatus: 'connected',
      connectedServices: ['All Engines'],
      lastSynced: '10m ago'
    }
  ];

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      
      {/* Account Badge Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-sm ${styles.pill}`}
        title={`Login AI aktif: ${activeEmail}. Klik untuk ganti email.`}
      >
        {/* Email Avatar Letter */}
        <div className={`w-5 h-5 rounded-lg flex items-center justify-center font-bold text-[10px] ${styles.badge} relative shadow-sm`}>
          {getInitial(activeEmail)}
          <span className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-black ${styles.dot}`} />
        </div>

        {/* Truncated Email Display */}
        <div className="flex flex-col text-left leading-none max-w-[130px] sm:max-w-[180px] md:max-w-[210px]">
          <span className="text-[9px] text-slate-400 font-medium tracking-wide uppercase">
            {serviceName ? `${serviceName} • Login` : 'Login AI'}
          </span>
          <span className="text-xs font-bold truncate text-white">
            {activeEmail || 'wahyou.ilahi@gmail.com'}
          </span>
        </div>

        <ChevronDown size={14} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Account Switcher Dropdown Modal/Popout */}
      {isOpen && (
        <div className={`absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border p-3 z-50 animate-in fade-in zoom-in-95 shadow-2xl backdrop-blur-xl ${styles.dropdown}`}>
          
          {/* Header */}
          <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-400" />
              <div>
                <h4 className="text-xs font-bold text-white">Pilih Akun Login AI</h4>
                <p className="text-[10px] text-slate-400">Ganti email login untuk jendela ini kapan saja</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Active Session
            </span>
          </div>

          {/* Connected Email Accounts List */}
          <div className="space-y-1.5 max-h-56 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 pr-0.5">
            {effectiveAccounts.map((acc) => {
              const isCurrent = acc.email.toLowerCase() === (activeEmail || '').toLowerCase();
              return (
                <div
                  key={acc.id}
                  onClick={() => {
                    onSelectAccount(acc.email);
                    setIsOpen(false);
                  }}
                  className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between gap-2.5 ${
                    isCurrent 
                      ? `${styles.activeItem} shadow-sm font-semibold` 
                      : `border-transparent text-slate-300 ${styles.itemHover}`
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                      isCurrent ? styles.badge : 'bg-white/10 text-slate-300'
                    }`}>
                      {getInitial(acc.email)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white truncate text-xs">{acc.email}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 truncate">{acc.label}</p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1">
                    {isCurrent ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                        <Check size={11} />
                        <span>Aktif</span>
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400 hover:text-white px-1.5 py-0.5 rounded bg-white/5 font-medium">
                        Pilih
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Actions */}
          <div className="pt-2.5 mt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenAddModal();
              }}
              className="flex-1 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus size={13} className="text-emerald-400" />
              <span>Tambah / Hubungkan Email Baru</span>
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
