import React from 'react';
import { 
  LayoutDashboard, MessageSquare, Bot, 
  Settings, Shield, Library, Zap, 
  MessageCircle, Send, Globe, ChevronLeft, ChevronRight,
  Sparkles, FileText, Activity, Radio, Calendar, Cpu,
  Users, Lock, ShieldCheck, UserCheck, HelpCircle
} from 'lucide-react';
import { PlatformId, AppUser } from '../../types';
import { ROLE_METADATA } from '../../utils/rbac';

interface SidebarProps {
  activeRoute?: string;
  currentView?: string;
  activePlatformFilter?: PlatformId;
  activeAIProvider?: PlatformId;
  onNavigate: (route: string, platformId?: PlatformId) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  integrations?: any[];
  totalUnreadCount?: number;
  unreadCount?: number;
  currentUser?: AppUser;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  currentView,
  activePlatformFilter,
  activeAIProvider,
  onNavigate,
  collapsed = false,
  onToggleCollapse,
  integrations = [],
  totalUnreadCount = 0,
  unreadCount = 0,
  currentUser
}) => {
  const currentActive = activeRoute || currentView || 'dashboard';
  const effectiveUnread = totalUnreadCount || unreadCount || 0;
  const userRole = currentUser?.role || 'super_admin';
  const roleMeta = ROLE_METADATA[userRole];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]';
      case 'connecting': return 'bg-amber-400 animate-pulse';
      default: return 'bg-rose-500';
    }
  };

  const getIntegration = (id: string) => (integrations || []).find(i => i && i.id === id);

  return (
    <aside 
      className={`h-screen bg-slate-950 border-r border-slate-800/80 flex flex-col transition-all duration-300 z-30 shrink-0 select-none ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/80 bg-slate-950/60 backdrop-blur-md">
        <div 
          className="flex items-center gap-3 cursor-pointer overflow-hidden" 
          onClick={() => onNavigate('dashboard')}
          id="btn-sidebar-logo"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center font-black text-white shadow-lg shadow-blue-600/20 shrink-0">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-white text-base tracking-tight leading-none truncate">
                MultiChat <span className="text-blue-400">Pro</span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium tracking-wider uppercase mt-1 truncate">
                All Chats, In One
              </span>
            </div>
          )}
        </div>

        <button 
          onClick={onToggleCollapse}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          id="btn-toggle-sidebar"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
        
        {/* Main Section */}
        <div>
          {!collapsed && (
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2 px-3">
              Main
            </p>
          )}
          <div className="space-y-1">
            <button
              onClick={() => onNavigate('dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                currentActive === 'dashboard' 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-dashboard"
              title="Dashboard"
            >
              <LayoutDashboard size={18} className="shrink-0" />
              {!collapsed && <span className="truncate">Dashboard</span>}
            </button>

            <button
              onClick={() => onNavigate('inbox')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                currentActive === 'inbox' && !activePlatformFilter
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-unified-inbox"
              title="Unified Inbox"
            >
              <div className="flex items-center gap-3 truncate">
                <MessageSquare size={18} className="shrink-0" />
                {!collapsed && <span className="truncate">Unified Inbox</span>}
              </div>
              {effectiveUnread > 0 && (
                <span className="bg-emerald-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 animate-pulse">
                  {effectiveUnread}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Communication Channels */}
        <div>
          {!collapsed && (
            <div className="flex items-center justify-between px-3 mb-2">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                Communication
              </p>
              <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                4 Ch
              </span>
            </div>
          )}
          <div className="space-y-1">
            {/* WhatsApp 1 */}
            <button
              onClick={() => onNavigate('inbox', 'whatsapp_1')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'inbox' && activePlatformFilter === 'whatsapp_1'
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-wa-1"
              title="WhatsApp 1"
            >
              <div className="flex items-center gap-3 truncate">
                <MessageCircle size={16} className="text-emerald-400 shrink-0" />
                {!collapsed && <span className="truncate">WhatsApp 1</span>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {!collapsed && getIntegration('whatsapp_1')?.unreadCount ? (
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-1.5 py-0.2 rounded">
                    {getIntegration('whatsapp_1')?.unreadCount}
                  </span>
                ) : null}
                <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('whatsapp_1')?.status || 'connected')}`} />
              </div>
            </button>

            {/* WhatsApp 2 */}
            <button
              onClick={() => onNavigate('inbox', 'whatsapp_2')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'inbox' && activePlatformFilter === 'whatsapp_2'
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-wa-2"
              title="WhatsApp 2"
            >
              <div className="flex items-center gap-3 truncate">
                <MessageCircle size={16} className="text-green-400 shrink-0" />
                {!collapsed && <span className="truncate">WhatsApp 2</span>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {!collapsed && getIntegration('whatsapp_2')?.unreadCount ? (
                  <span className="text-[10px] bg-green-500/20 text-green-400 font-bold px-1.5 py-0.2 rounded">
                    {getIntegration('whatsapp_2')?.unreadCount}
                  </span>
                ) : null}
                <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('whatsapp_2')?.status || 'connected')}`} />
              </div>
            </button>

            {/* Telegram */}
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
                <Send size={16} className="text-sky-400 shrink-0" />
                {!collapsed && <span className="truncate">Telegram Support</span>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {!collapsed && getIntegration('telegram')?.unreadCount ? (
                  <span className="text-[10px] bg-sky-500/20 text-sky-400 font-bold px-1.5 py-0.2 rounded">
                    {getIntegration('telegram')?.unreadCount}
                  </span>
                ) : null}
                <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('telegram')?.status || 'connected')}`} />
              </div>
            </button>

            {/* Messenger */}
            <button
              onClick={() => onNavigate('inbox', 'messenger')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'inbox' && activePlatformFilter === 'messenger'
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-messenger"
              title="Facebook Messenger"
            >
              <div className="flex items-center gap-3 truncate">
                <Globe size={16} className="text-indigo-400 shrink-0" />
                {!collapsed && <span className="truncate">FB Messenger</span>}
              </div>
              <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('messenger')?.status || 'connected')}`} />
            </button>
          </div>
        </div>

        {/* AI Workspace */}
        <div>
          {!collapsed && (
            <div className="flex items-center justify-between px-3 mb-2">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                AI Workspace
              </p>
              <span className="text-[9px] bg-purple-950/80 text-purple-300 px-1.5 py-0.5 rounded font-mono border border-purple-800/40">
                Multi-AI
              </span>
            </div>
          )}
          <div className="space-y-1">
            {/* AI Compare */}
            <button
              onClick={() => onNavigate('ai_compare')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                currentActive === 'ai_compare' 
                  ? 'bg-gradient-to-r from-amber-500/30 to-purple-600/30 text-amber-300 border border-amber-500/40 shadow-sm' 
                  : 'text-amber-400/90 hover:bg-slate-900 hover:text-amber-300'
              }`}
              id="nav-ai-compare"
              title="AI Compare Mode"
            >
              <div className="flex items-center gap-3 truncate">
                <Sparkles size={16} className="text-amber-400 shrink-0 animate-bounce" />
                {!collapsed && <span className="truncate">AI Compare Mode</span>}
              </div>
              {!collapsed && (
                <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">
                  Live
                </span>
              )}
            </button>

            {/* Google AI Studio / Gemini */}
            <button
              onClick={() => onNavigate('ai_workspace', 'aistudio')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'ai_workspace' && (activeAIProvider === 'aistudio' || !activeAIProvider)
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-ai-studio"
              title="Google AI Studio"
            >
              <div className="flex items-center gap-3 truncate">
                <Sparkles size={16} className="text-blue-400 shrink-0" />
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
                <Bot size={16} className="text-teal-400 shrink-0" />
                {!collapsed && <span className="truncate">ChatGPT</span>}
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
                <Zap size={16} className="text-amber-400 shrink-0" />
                {!collapsed && <span className="truncate">Claude AI</span>}
              </div>
              <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('claude')?.status || 'connected')}`} />
            </button>

            {/* IA Dola */}
            <button
              onClick={() => onNavigate('ai_workspace', 'dola')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'ai_workspace' && activeAIProvider === 'dola'
                  ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-ia-dola"
              title="IA Dola (Smart Assistant)"
            >
              <div className="flex items-center gap-3 truncate">
                <Calendar size={16} className="text-violet-400 shrink-0" />
                {!collapsed && <span className="truncate">IA Dola (Smart Ops)</span>}
              </div>
              <div className={`w-2 h-2 rounded-full ${getStatusColor(getIntegration('dola')?.status || 'connected')}`} />
            </button>

            {/* IA Qwen */}
            <button
              onClick={() => onNavigate('ai_workspace', 'qwen')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'ai_workspace' && activeAIProvider === 'qwen'
                  ? 'bg-fuchsia-600/20 text-fuchsia-300 border border-fuchsia-500/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-ia-qwen"
              title="IA Qwen (Qwen 2.5 / Max)"
            >
              <div className="flex items-center gap-3 truncate">
                <Cpu size={16} className="text-fuchsia-400 shrink-0" />
                {!collapsed && <span className="truncate">IA Qwen (2.5 / Max)</span>}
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
                  ? 'bg-blue-600 text-white' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-prompts"
              title="Prompt Library"
            >
              <Library size={16} className="shrink-0 text-indigo-400" />
              {!collapsed && <span className="truncate">Prompt Library</span>}
            </button>

            <button
              onClick={() => onNavigate('files')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'files' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-files"
              title="Files & Attachments"
            >
              <FileText size={16} className="shrink-0 text-emerald-400" />
              {!collapsed && <span className="truncate">Files & Attachments</span>}
            </button>

            {/* User Management & Password Settings (RBAC) */}
            <button
              onClick={() => onNavigate('users')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'users' 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-users-management"
              title="Manajemen User & Password"
            >
              <div className="flex items-center gap-3 truncate">
                <Users size={16} className="shrink-0 text-amber-400" />
                {!collapsed && <span className="truncate">Manajemen User (RBAC)</span>}
              </div>
              {!collapsed && (userRole === 'user' || userRole === 'guest') && (
                <Lock size={12} className="text-slate-500 shrink-0" />
              )}
            </button>

            <button
              onClick={() => onNavigate('integrations')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'integrations' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-integrations"
              title="Integrations Hub"
            >
              <div className="flex items-center gap-3 truncate">
                <Activity size={16} className="shrink-0 text-sky-400" />
                {!collapsed && <span className="truncate">Integrations Hub</span>}
              </div>
              {!collapsed && (userRole === 'user' || userRole === 'guest') && (
                <span className="text-[9px] bg-slate-800 text-slate-400 px-1 py-0.2 rounded font-mono">View Only</span>
              )}
            </button>

            <button
              onClick={() => onNavigate('security')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'security' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-security"
              title="Security & Logs"
            >
              <div className="flex items-center gap-3 truncate">
                <Shield size={16} className="shrink-0 text-rose-400" />
                {!collapsed && <span className="truncate">Security & Logs</span>}
              </div>
              {!collapsed && (userRole === 'user' || userRole === 'guest') && (
                <Lock size={12} className="text-slate-500 shrink-0" />
              )}
            </button>

            <button
              onClick={() => onNavigate('settings')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentActive === 'settings' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
              id="nav-settings"
              title="Settings"
            >
              <Settings size={16} className="shrink-0 text-slate-400" />
              {!collapsed && <span className="truncate">Settings</span>}
            </button>
          </div>
        </div>

      </div>

      {/* User Footer with Live Current User Display */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/80">
        <div 
          onClick={() => onNavigate('users')}
          className="flex items-center gap-3 p-2 rounded-xl bg-slate-900/60 border border-slate-800/60 hover:bg-slate-900 hover:border-slate-700 cursor-pointer transition-all"
          title="Klik untuk membuka Manajemen User & Kredensial"
          id="btn-sidebar-user-profile"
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
              <p className="text-xs font-semibold text-white truncate leading-tight">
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
      </div>
    </aside>
  );
};
