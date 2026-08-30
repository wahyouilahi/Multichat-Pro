import React, { useState } from 'react';
import { 
  LayoutDashboard, Inbox, Sparkles, Bot, Zap, 
  Library, Shield, FileText, Settings, ChevronLeft, 
  ChevronRight, MessageSquare, Plus, Activity,
  Layers, Lock, Users, Calendar, Cpu, LogOut, CheckCircle2, ShieldCheck
} from 'lucide-react';
import { PlatformId, IntegrationAccount, AppUser } from '../../types';
import { ROLE_METADATA } from '../../utils/rbac';
import { Language, TRANSLATIONS } from '../../utils/i18n';
import { BrandIcon } from '../common/BrandIcon';

interface SidebarProps {
  currentView: string;
  activePlatformFilter?: PlatformId;
  activeAIProvider?: PlatformId;
  onNavigate: (view: string, platformId?: PlatformId) => void;
  integrations?: IntegrationAccount[];
  totalUnreadCount?: number;
  currentUser?: AppUser;
  language?: Language;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  activePlatformFilter,
  activeAIProvider = 'aistudio',
  onNavigate,
  integrations = [],
  totalUnreadCount = 0,
  currentUser,
  language = 'id',
  onLogout
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const t = TRANSLATIONS[language] || TRANSLATIONS.id;

  const currentActive = currentView;
  const userRole = currentUser?.role || 'super_admin';
  const roleMeta = ROLE_METADATA[userRole] || ROLE_METADATA.super_admin;

  const getIntegration = (id: PlatformId) => integrations.find(i => i.id === id);

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'connected': return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]';
      case 'connecting': return 'bg-amber-500 animate-pulse';
      default: return 'bg-rose-500';
    }
  };

  return (
    <aside 
      className={`relative flex flex-col border-r border-slate-800/80 bg-slate-950 transition-all duration-300 z-30 select-none ${
        collapsed ? 'w-20' : 'w-64 sm:w-72'
      }`}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-slate-800/80 bg-slate-950/50">
        <div 
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-3 cursor-pointer overflow-hidden"
          title="MultiChat Pro"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 shrink-0">
            <Layers size={20} className="animate-pulse" />
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-white text-base tracking-tight leading-none truncate">
                MultiChat <span className="text-blue-400">Pro</span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium tracking-wider uppercase mt-1 truncate">
                {t.allChatsInOne}
              </span>
            </div>
          )}
        </div>

        {/* Collapse Sidebar Button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors hidden md:block cursor-pointer"
          title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation Links Area */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
        
        {/* Main Hub Section */}
        <div>
          {!collapsed && (
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2 px-3">
              Main Hub
            </p>
          )}
          <div className="space-y-1">
            <button
              onClick={() => onNavigate('dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'dashboard' 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-bold' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-dashboard"
              title={t.dashboard}
            >
              <LayoutDashboard size={18} className="shrink-0" />
              {!collapsed && <span className="truncate">{t.dashboard}</span>}
            </button>

            <button
              onClick={() => onNavigate('inbox')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'inbox' && !activePlatformFilter
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-bold' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-unified-inbox"
              title={t.inbox}
            >
              <div className="flex items-center gap-3 truncate">
                <Inbox size={18} className="shrink-0" />
                {!collapsed && <span className="truncate">{t.inbox}</span>}
              </div>
              {totalUnreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white shrink-0 shadow-sm">
                  {totalUnreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() => onNavigate('ai_compare')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'ai_compare' 
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30 font-bold' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-ai-compare"
              title={t.aiCompareNav}
            >
              <div className="flex items-center gap-3 truncate">
                <Sparkles size={18} className="text-amber-400 shrink-0 animate-pulse" />
                {!collapsed && <span className="truncate">{t.aiCompareNav}</span>}
              </div>
              {!collapsed && (
                <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30 font-mono">
                  5x AI
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Communication Channels Section */}
        <div>
          {!collapsed && (
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2 px-3">
              {t.channelsAndBots}
            </p>
          )}
          <div className="space-y-1">
            {/* WhatsApp Instance 1 */}
            <button
              onClick={() => onNavigate('inbox', 'whatsapp_1')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'inbox' && activePlatformFilter === 'whatsapp_1'
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-wa-1"
              title="WhatsApp #1"
            >
              <div className="flex items-center gap-3 truncate">
                <BrandIcon name="whatsapp" size={17} />
                {!collapsed && <span className="truncate">WhatsApp #1</span>}
              </div>
              <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('whatsapp_1')?.status || 'connected')}`} />
            </button>

            {/* WhatsApp Instance 2 */}
            <button
              onClick={() => onNavigate('inbox', 'whatsapp_2')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'inbox' && activePlatformFilter === 'whatsapp_2'
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-wa-2"
              title="WhatsApp #2"
            >
              <div className="flex items-center gap-3 truncate">
                <BrandIcon name="whatsapp" size={17} />
                {!collapsed && <span className="truncate">WhatsApp #2</span>}
              </div>
              <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('whatsapp_2')?.status || 'connected')}`} />
            </button>

            {/* Telegram Channel */}
            <button
              onClick={() => onNavigate('inbox', 'telegram')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'inbox' && activePlatformFilter === 'telegram'
                  ? 'bg-sky-600/20 text-sky-300 border border-sky-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-telegram"
              title="Telegram"
            >
              <div className="flex items-center gap-3 truncate">
                <BrandIcon name="telegram" size={17} />
                {!collapsed && <span className="truncate">Telegram</span>}
              </div>
              <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('telegram')?.status || 'connected')}`} />
            </button>

            {/* Messenger Channel */}
            <button
              onClick={() => onNavigate('inbox', 'messenger')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'inbox' && activePlatformFilter === 'messenger'
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-messenger"
              title="FB Messenger Solution"
            >
              <div className="flex items-center gap-3 truncate">
                <BrandIcon name="messenger" size={17} />
                {!collapsed && <span className="truncate">FB Messenger</span>}
              </div>
              <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('messenger')?.status || 'connected')}`} />
            </button>
          </div>
        </div>

        {/* Dedicated AI Engines Section */}
        <div>
          {!collapsed && (
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2 px-3">
              {t.aiEngines}
            </p>
          )}
          <div className="space-y-1">
            {/* Google AI Studio */}
            <button
              onClick={() => onNavigate('ai_workspace', 'aistudio')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'ai_workspace' && activeAIProvider === 'aistudio'
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-ai-studio"
              title="Google AI Studio (Gemini)"
            >
              <div className="flex items-center gap-3 truncate">
                <BrandIcon name="aistudio" size={17} />
                {!collapsed && <span className="truncate">Google AI Studio</span>}
              </div>
              <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('aistudio')?.status || 'connected')}`} />
            </button>

            {/* ChatGPT */}
            <button
              onClick={() => onNavigate('ai_workspace', 'chatgpt')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'ai_workspace' && (activeAIProvider === 'chatgpt' || activeAIProvider === 'chatgpt_1' || activeAIProvider === 'chatgpt_2')
                  ? 'bg-teal-600/20 text-teal-300 border border-teal-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-chatgpt"
              title="ChatGPT (OpenAI)"
            >
              <div className="flex items-center gap-3 truncate">
                <BrandIcon name="chatgpt" size={17} />
                {!collapsed && <span className="truncate">ChatGPT (OpenAI)</span>}
              </div>
              <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('chatgpt')?.status || 'connected')}`} />
            </button>

            {/* Claude */}
            <button
              onClick={() => onNavigate('ai_workspace', 'claude')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'ai_workspace' && (activeAIProvider === 'claude' || activeAIProvider === 'claude_1' || activeAIProvider === 'claude_2')
                  ? 'bg-amber-600/20 text-amber-300 border border-amber-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-claude"
              title="Claude (Anthropic)"
            >
              <div className="flex items-center gap-3 truncate">
                <BrandIcon name="claude" size={17} />
                {!collapsed && <span className="truncate">Claude AI</span>}
              </div>
              <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('claude')?.status || 'connected')}`} />
            </button>

            {/* Dola (Renamed from IA Dola) */}
            <button
              onClick={() => onNavigate('ai_workspace', 'dola')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'ai_workspace' && activeAIProvider === 'dola'
                  ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-ia-dola"
              title="Dola"
            >
              <div className="flex items-center gap-3 truncate">
                <BrandIcon name="dola" size={17} />
                {!collapsed && <span className="truncate">Dola</span>}
              </div>
              <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('dola')?.status || 'connected')}`} />
            </button>

            {/* Qwen (Renamed from IA Qwen) */}
            <button
              onClick={() => onNavigate('ai_workspace', 'qwen')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'ai_workspace' && activeAIProvider === 'qwen'
                  ? 'bg-fuchsia-600/20 text-fuchsia-300 border border-fuchsia-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-ia-qwen"
              title="Qwen"
            >
              <div className="flex items-center gap-3 truncate">
                <BrandIcon name="qwen" size={17} />
                {!collapsed && <span className="truncate">Qwen</span>}
              </div>
              <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('qwen')?.status || 'connected')}`} />
            </button>
          </div>
        </div>

        {/* Tools & System */}
        <div>
          {!collapsed && (
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2 px-3">
              Tools & System
            </p>
          )}
          <div className="space-y-1">
            <button
              onClick={() => onNavigate('prompt_library')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'prompt_library' 
                  ? 'bg-blue-600 text-white font-bold shadow' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-prompts"
              title={t.promptLibrary}
            >
              <Library size={16} className="shrink-0 text-indigo-400" />
              {!collapsed && <span className="truncate">{t.promptLibrary}</span>}
            </button>

            <button
              onClick={() => onNavigate('files')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'files' 
                  ? 'bg-blue-600 text-white font-bold shadow' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-files"
              title={t.filesMedia}
            >
              <FileText size={16} className="shrink-0 text-emerald-400" />
              {!collapsed && <span className="truncate">{t.filesMedia}</span>}
            </button>

            {/* User Management & Password Settings (RBAC) */}
            <button
              onClick={() => onNavigate('users')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'users' 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-users-management"
              title={t.userManagement}
            >
              <div className="flex items-center gap-3 truncate">
                <Users size={16} className="shrink-0 text-amber-400" />
                {!collapsed && <span className="truncate">{t.userManagement}</span>}
              </div>
            </button>

            <button
              onClick={() => onNavigate('integrations')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'integrations' 
                  ? 'bg-blue-600 text-white font-bold shadow' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-integrations"
              title={t.manageIntegrations}
            >
              <div className="flex items-center gap-3 truncate">
                <Activity size={16} className="shrink-0 text-sky-400" />
                {!collapsed && <span className="truncate">Integrations Hub</span>}
              </div>
            </button>

            <button
              onClick={() => onNavigate('security')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'security' 
                  ? 'bg-blue-600 text-white font-bold shadow' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-security"
              title={t.securityLogs}
            >
              <div className="flex items-center gap-3 truncate">
                <Shield size={16} className="shrink-0 text-rose-400" />
                {!collapsed && <span className="truncate">{t.securityLogs}</span>}
              </div>
            </button>

            <button
              onClick={() => onNavigate('settings')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'settings' 
                  ? 'bg-blue-600 text-white font-bold shadow' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-settings"
              title={t.settings}
            >
              <Settings size={16} className="shrink-0 text-slate-400" />
              {!collapsed && <span className="truncate">{t.settings}</span>}
            </button>
          </div>
        </div>

      </div>

      {/* User Footer with Live Current User Display & Logout Button */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/80 space-y-2">
        <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-900/60 border border-slate-800/60 hover:bg-slate-900 hover:border-slate-700 transition-all">
          <div 
            onClick={() => onNavigate('users')}
            className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer"
            title="Buka Manajemen User"
          >
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-lg object-cover border border-slate-700 shrink-0"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center font-bold text-white text-xs shrink-0 shadow-md">
                {(currentUser?.name || 'Super Admin').split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
            )}
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate leading-tight">
                  {currentUser?.name || 'Wahyu Ilahi'}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${userRole === 'super_admin' ? 'bg-rose-400' : userRole === 'admin' ? 'bg-purple-400' : userRole === 'user' ? 'bg-blue-400' : 'bg-amber-400'}`} />
                  <span className={`text-[10px] font-bold ${roleMeta.badgeText} truncate`}>
                    {roleMeta.label}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Log Out Action for Every User Level */}
          {onLogout && (
            <button
              onClick={onLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
              title={t.logout}
              id="btn-sidebar-quick-logout"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>

        {/* Copyright notice at bottom */}
        {!collapsed && (
          <div className="text-[10px] text-slate-500 text-center font-mono select-all px-1">
            {t.copyright}
          </div>
        )}
      </div>
    </aside>
  );
};
