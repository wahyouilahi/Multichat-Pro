import React, { useState } from 'react';
import { 
  Search, Bell, Sparkles, Shield, User, 
  Check, Moon, Sun, Monitor, X, ExternalLink,
  MessageCircle, Send, Globe, Bot, Zap, Key, Users, LogIn, Fingerprint,
  LogOut, Languages
} from 'lucide-react';
import { AppNotification, PlatformId, AppUser } from '../../types';
import { ROLE_METADATA } from '../../utils/rbac';
import { Language, TRANSLATIONS } from '../../utils/i18n';

interface TopbarProps {
  onNavigate: (route: string, platformId?: PlatformId) => void;
  onOpenCompare?: (promptText?: string) => void;
  notifications?: AppNotification[];
  onMarkNotificationRead?: (id: string) => void;
  onClearAllNotifications?: () => void;
  globalSearchQuery?: string;
  onSearchChange?: (query: string) => void;
  unreadCount?: number;
  theme?: 'dark' | 'light' | 'system';
  onToggleTheme?: (theme: 'dark' | 'light' | 'system') => void;
  language?: Language;
  onToggleLanguage?: (lang: Language) => void;
  currentUser?: AppUser;
  onOpenLoginModal?: () => void;
  onLogout?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  onNavigate,
  onOpenCompare,
  notifications = [],
  onMarkNotificationRead = (_id: string) => {},
  onClearAllNotifications = () => {},
  globalSearchQuery = '',
  onSearchChange = (_query: string) => {},
  unreadCount = 0,
  theme = 'dark',
  onToggleTheme = (_theme: 'dark' | 'light' | 'system') => {},
  language = 'id',
  onToggleLanguage = (_lang: Language) => {},
  currentUser,
  onOpenLoginModal,
  onLogout
}) => {
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const t = TRANSLATIONS[language] || TRANSLATIONS.id;
  const unreadNotifs = (notifications || []).filter(n => n && !n.read);
  const userRole = currentUser?.role || 'super_admin';
  const roleMeta = ROLE_METADATA[userRole] || ROLE_METADATA.super_admin;

  const handleLogoutClick = () => {
    setShowProfileMenu(false);
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <header className="h-16 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl flex items-center justify-between px-4 sm:px-6 z-20 shrink-0 select-none transition-colors">
      
      {/* Global Search Bar */}
      <div className="flex-1 max-w-xl relative">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 text-slate-400 pointer-events-none" size={16} />
          <input 
            type="text" 
            value={globalSearchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder} 
            className="w-full bg-slate-900/90 border border-slate-800 text-slate-200 placeholder-slate-400 text-xs rounded-xl py-2 pl-10 pr-9 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-inner"
            id="input-global-search"
          />
          {globalSearchQuery && (
            <button 
              onClick={() => onSearchChange('')}
              className="absolute right-3 text-slate-400 hover:text-slate-200"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Right Controls & Indicators */}
      <div className="flex items-center gap-2 sm:gap-3 ml-4">
        
        {/* Language Switcher Button */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 shadow-sm">
          <button
            onClick={() => onToggleLanguage('id')}
            className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
              language === 'id' 
                ? 'bg-blue-600 text-white shadow' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Bahasa Indonesia"
            id="btn-lang-id"
          >
            <span>🇮🇩</span>
            <span className="hidden sm:inline">ID</span>
          </button>
          <button
            onClick={() => onToggleLanguage('en')}
            className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
              language === 'en' 
                ? 'bg-blue-600 text-white shadow' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="English"
            id="btn-lang-en"
          >
            <span>🇬🇧</span>
            <span className="hidden sm:inline">EN</span>
          </button>
        </div>

        {/* Quick Launch AI Compare Button */}
        <button
          onClick={() => onNavigate('ai_compare')}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/20 via-purple-500/20 to-blue-500/20 border border-amber-500/30 text-amber-300 hover:text-amber-200 hover:border-amber-400 text-xs font-semibold shadow-sm transition-all cursor-pointer"
          id="btn-topbar-quick-compare"
        >
          <Sparkles size={14} className="text-amber-400 animate-spin" />
          <span>{t.aiCompare}</span>
        </button>

        {/* Global Connection Health Status Pill */}
        <div 
          onClick={() => onNavigate('integrations')}
          className="cursor-pointer hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-[11px] text-slate-300 font-medium transition-all"
          title={t.activeChannels}
          id="badge-integrations-status"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span>{t.activeChannels}</span>
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifPopover(!showNotifPopover)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 transition-colors relative cursor-pointer"
            id="btn-topbar-notifications"
            title={t.notifications}
          >
            <Bell size={18} />
            {unreadNotifs.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white font-black text-[9px] flex items-center justify-center rounded-full border-2 border-slate-950 shadow-md">
                {unreadNotifs.length}
              </span>
            )}
          </button>

          {/* Notifications Popover */}
          {showNotifPopover && (
            <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
                <div className="flex items-center gap-2">
                  <Bell size={16} className="text-blue-400" />
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    {t.notifications}
                  </h4>
                  {unreadNotifs.length > 0 && (
                    <span className="text-[10px] bg-blue-600/30 text-blue-300 px-1.5 py-0.2 rounded font-bold">
                      {unreadNotifs.length} new
                    </span>
                  )}
                </div>
                {unreadNotifs.length > 0 && (
                  <button 
                    onClick={onClearAllNotifications}
                    className="text-[10px] text-slate-400 hover:text-slate-200"
                  >
                    {t.markAllRead}
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    {t.noNotifs}
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div 
                      key={n.id}
                      onClick={() => {
                        onMarkNotificationRead(n.id);
                        if (n.link) {
                          onNavigate(n.link);
                          setShowNotifPopover(false);
                        }
                      }}
                      className={`p-3.5 flex items-start gap-3 hover:bg-slate-800/60 cursor-pointer transition-colors ${
                        !n.read ? 'bg-blue-600/5' : ''
                      }`}
                    >
                      <div className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                        n.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' :
                        n.type === 'warning' ? 'bg-amber-500/20 text-amber-400' :
                        n.type === 'error' ? 'bg-rose-500/20 text-rose-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {n.platform === 'whatsapp_1' || n.platform === 'whatsapp_2' ? <MessageCircle size={14} /> :
                         n.platform === 'telegram' ? <Send size={14} /> :
                         n.platform === 'messenger' ? <Globe size={14} /> :
                         n.platform?.includes('gpt') ? <Bot size={14} /> :
                         n.platform?.includes('claude') ? <Zap size={14} /> :
                         <Sparkles size={14} />}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-1">
                          <p className={`text-xs font-semibold truncate ${!n.read ? 'text-white' : 'text-slate-300'}`}>
                            {n.title}
                          </p>
                          <span className="text-[10px] text-slate-400 shrink-0">
                            {n.timestamp}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                          {n.message}
                        </p>
                      </div>

                      {!n.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-1" />
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="p-2 border-t border-slate-800 bg-slate-950/60 text-center">
                <button 
                  onClick={() => {
                    onNavigate('security');
                    setShowNotifPopover(false);
                  }}
                  className="text-[11px] text-blue-400 hover:text-blue-300 font-medium flex items-center justify-center gap-1 w-full py-1"
                >
                  <span>{t.viewAllLogs}</span>
                  <ExternalLink size={12} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative pl-2 border-l border-slate-800">
          <button 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-900 transition-colors cursor-pointer"
            id="btn-topbar-profile"
          >
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-lg object-cover border border-slate-700 shadow-md"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
                {(currentUser?.name || 'Super Admin').split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
            )}
            <div className="hidden lg:block text-left">
              <p className="text-xs font-bold text-white leading-tight">
                {currentUser?.name || 'Wahyu Ilahi'}
              </p>
              <p className="text-[10px] text-slate-400 leading-tight font-mono">
                @{currentUser?.username || 'superadmin'}
              </p>
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-3 w-72 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="p-3 border-b border-slate-800 bg-slate-950/40 rounded-xl mb-2">
                <p className="text-xs font-bold text-white">{currentUser?.name || 'Wahyu Ilahi'}</p>
                <p className="text-[10px] text-slate-400 truncate font-mono">{currentUser?.email || 'wahyu.ilahi@beraucoal.co.id'}</p>
                <div className={`mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold border ${roleMeta.badgeBg} ${roleMeta.badgeText} ${roleMeta.badgeBorder}`}>
                  <Shield size={10} />
                  <span>{roleMeta.label} ({roleMeta.securityLevel.split(' - ')[0]})</span>
                </div>
              </div>

              {/* Theme Switcher */}
              <div className="px-3 py-2 border-b border-slate-800 mb-2">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1.5 tracking-wider">
                  {t.appearance}
                </p>
                <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-lg">
                  <button 
                    onClick={() => onToggleTheme('dark')}
                    className={`flex items-center justify-center gap-1 py-1 rounded text-[10px] font-medium transition-all cursor-pointer ${
                      theme === 'dark' ? 'bg-slate-800 text-white shadow font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                    id="btn-theme-dark"
                  >
                    <Moon size={12} /> {t.dark}
                  </button>
                  <button 
                    onClick={() => onToggleTheme('light')}
                    className={`flex items-center justify-center gap-1 py-1 rounded text-[10px] font-medium transition-all cursor-pointer ${
                      theme === 'light' ? 'bg-blue-600 text-white shadow font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                    id="btn-theme-light"
                  >
                    <Sun size={12} /> {t.light}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <button 
                  onClick={() => {
                    onNavigate('users');
                    setShowProfileMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors flex items-center gap-2"
                >
                  <Users size={14} className="text-amber-400" />
                  <span>{t.userManagement}</span>
                </button>

                {onOpenLoginModal && (
                  <button 
                    onClick={() => {
                      setShowProfileMenu(false);
                      onOpenLoginModal();
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-blue-400 hover:bg-blue-600/20 hover:text-blue-300 transition-colors flex items-center gap-2"
                  >
                    <Fingerprint size={14} />
                    <span>{t.switchAccount}</span>
                  </button>
                )}

                <button 
                  onClick={() => {
                    onNavigate('settings');
                    setShowProfileMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  {t.workspaceSettings}
                </button>
                <button 
                  onClick={() => {
                    onNavigate('security');
                    setShowProfileMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  {t.securityKeys}
                </button>
                <button 
                  onClick={() => {
                    onNavigate('integrations');
                    setShowProfileMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  {t.manageIntegrations}
                </button>

                {/* LOG OUT BUTTON FOR ALL LEVELS */}
                <div className="pt-2 border-t border-slate-800/80">
                  <button 
                    onClick={handleLogoutClick}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors flex items-center gap-2 cursor-pointer"
                    id="btn-topbar-logout"
                  >
                    <LogOut size={14} className="text-rose-400" />
                    <span>{t.logout}</span>
                  </button>
                </div>

              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
