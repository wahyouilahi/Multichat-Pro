import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { Dashboard } from './pages/Dashboard';
import { UnifiedInbox } from './pages/UnifiedInbox';
import { AIComparePage } from './pages/AIComparePage';
import { AIWorkspacePage } from './pages/AIWorkspacePage';
import { PromptLibraryPage } from './pages/PromptLibraryPage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { SecurityPage } from './pages/SecurityPage';
import { FilesPage } from './pages/FilesPage';
import { SettingsPage } from './pages/SettingsPage';
import { UsersPage } from './pages/UsersPage';
import { LoginModal } from './components/auth/LoginModal';

import { 
  INITIAL_CONVERSATIONS, 
  INITIAL_INTEGRATIONS, 
  INITIAL_PROMPTS, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_USERS,
  INITIAL_GMAIL_ACCOUNTS
} from './data/mockData';
import { 
  PlatformId, 
  Conversation, 
  ChatMessage, 
  IntegrationAccount, 
  PromptTemplate, 
  AuditLog,
  AppNotification,
  AppUser,
  ConnectedGmailAccount,
  AIThread
} from './types';
import { ROLE_METADATA } from './utils/rbac';
import { Language, TRANSLATIONS } from './utils/i18n';
import { executeAIChat } from './utils/aiService';

const USERS_STORAGE_KEY = 'multichat_users_v2';
const CURRENT_USER_STORAGE_KEY = 'multichat_current_user_v2';
const THEME_STORAGE_KEY = 'multichat_theme_v2';
const LANG_STORAGE_KEY = 'multichat_lang_v2';
const AI_THREADS_STORAGE_KEY = 'multichat_ai_threads_v4';

export default function App() {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [activePlatformFilter, setActivePlatformFilter] = useState<PlatformId | undefined>(undefined);
  const [activeAIProvider, setActiveAIProvider] = useState<PlatformId>('aistudio');
  const [comparePrompt, setComparePrompt] = useState<string>('');
  const [isAiDrafting, setIsAiDrafting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Application State
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [messagesMap, setMessagesMap] = useState<Record<string, ChatMessage[]>>(INITIAL_MESSAGES);
  const [integrations, setIntegrations] = useState<IntegrationAccount[]>(INITIAL_INTEGRATIONS);
  const [prompts, setPrompts] = useState<PromptTemplate[]>(INITIAL_PROMPTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  // AI conversations are owned by App so they survive provider/page switches.
  // The workspace component is intentionally kept mounted, but keeping the source
  // of truth here also protects history if the workspace is ever remounted.
  const [aiThreads, setAiThreads] = useState<AIThread[]>(() => {
    try {
      const saved = localStorage.getItem(AI_THREADS_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('Failed to load AI threads:', e);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(AI_THREADS_STORAGE_KEY, JSON.stringify(aiThreads));
    } catch (e) {
      console.error('Failed to persist AI threads:', e);
    }
  }, [aiThreads]);

  const handleSaveAIThread = (thread: AIThread) => {
    setAiThreads(prev => [thread, ...prev.filter(t => t.id !== thread.id)]);
  };

  const handleDeleteAIThread = (threadId: string) => {
    setAiThreads(prev => prev.filter(t => t.id !== threadId));
  };

  // Gmail & Google Workspace AI Accounts State
  const [gmailAccounts, setGmailAccounts] = useState<ConnectedGmailAccount[]>(INITIAL_GMAIL_ACCOUNTS);
  const [activeGmailEmail, setActiveGmailEmail] = useState<string>('wahyou.ilahi@gmail.com');

  // Persistent User Management State
  const [users, setUsers] = useState<AppUser[]>(() => {
    try {
      const saved = localStorage.getItem(USERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load users from localStorage:', e);
    }
    return INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<AppUser>(() => {
    try {
      const saved = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.id) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load current user from localStorage:', e);
    }
    return INITIAL_USERS[0];
  });

  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  // Appearance & Language State
  const [theme, setTheme] = useState<'dark' | 'light' | 'system'>(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
        return savedTheme;
      }
    } catch (e) {}
    return 'dark';
  });

  const [language, setLanguage] = useState<Language>(() => {
    try {
      const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === 'en' || savedLang === 'id') {
        return savedLang;
      }
    } catch (e) {}
    return 'id';
  });

  // Sync users to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch (e) {
      console.error('Failed to persist users:', e);
    }
  }, [users]);

  // Sync current user to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(currentUser));
    } catch (e) {
      console.error('Failed to persist current user:', e);
    }
  }, [currentUser]);

  // Sync theme to DOM & localStorage
  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (e) {}

    const isLight = theme === 'light';
    if (isLight) {
      document.documentElement.classList.add('light', 'theme-light');
      document.body.classList.add('light', 'theme-light');
    } else {
      document.documentElement.classList.remove('light', 'theme-light');
      document.body.classList.remove('light', 'theme-light');
    }
  }, [theme]);

  // Sync language to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch (e) {}
  }, [language]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Unread badge calculation
  const totalUnreadCount = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);

  // Gmail Account Switcher & Sync Handlers
  const handleSelectGmailAccount = (email: string) => {
    setActiveGmailEmail(email);
    setIntegrations(prev => prev.map(i => {
      if (i.category === 'ai') {
        return {
          ...i,
          details: {
            ...i.details,
            connectedGmail: email,
            lastActive: 'Just now'
          }
        };
      }
      return i;
    }));

    const newLog: AuditLog = {
      id: `log_gmail_${Date.now()}`,
      action: 'CHANGE_SETTINGS',
      actor: `${currentUser.name} (${ROLE_METADATA[currentUser.role]?.label || currentUser.role})`,
      details: `Switched global connected Gmail account for all AI engines to: ${email}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleAddGmailAccount = (email: string, label: string) => {
    const newAccount: ConnectedGmailAccount = {
      id: `acc_gmail_${Date.now()}`,
      email,
      label,
      isDefault: false,
      authStatus: 'connected',
      connectedServices: ['Google AI Studio (Gemini)', 'ChatGPT (OpenAI)', 'Claude (Anthropic)', 'Dola', 'Qwen', 'Gmail AI Sync'],
      lastSynced: 'Baru saja'
    };
    setGmailAccounts(prev => [...prev, newAccount]);
    handleSelectGmailAccount(email);
  };

  const handleRemoveGmailAccount = (id: string) => {
    setGmailAccounts(prev => prev.filter(a => a.id !== id));
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleClearAllNotifications = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  // Navigation handlers
  const handleNavigate = (view: string, filter?: PlatformId) => {
    setCurrentView(view);
    setActivePlatformFilter(filter);
    if (view === 'ai_workspace' && filter) {
      setActiveAIProvider(filter);
    }
  };

  const handleOpenAICompare = (promptText?: string) => {
    if (promptText) {
      setComparePrompt(promptText);
    }
    setCurrentView('ai_compare');
  };

  // User Management Actions with Persistence
  const handleAddUser = (newUserData: Omit<AppUser, 'id' | 'createdAt' | 'lastLogin'>) => {
    const newUser: AppUser = {
      ...newUserData,
      id: `usr_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      lastLogin: 'Belum login'
    };

    const updatedUsers = [newUser, ...users];
    setUsers(updatedUsers);

    const newLog: AuditLog = {
      id: `log_usr_${Date.now()}`,
      action: 'CREATE_USER',
      actor: `${currentUser.name} (${ROLE_METADATA[currentUser.role]?.label || currentUser.role})`,
      details: `Created new user account "${newUser.name}" (@${newUser.username}) with role: ${ROLE_METADATA[newUser.role]?.label || newUser.role}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);
    showToast(`Pengguna baru "${newUser.name}" berhasil ditambahkan dan disimpan.`);
  };

  const handleUpdateUser = (id: string, updates: Partial<AppUser>) => {
    const targetUser = users.find(u => u.id === id);
    const updatedUsers = users.map(u => u.id === id ? { ...u, ...updates } : u);
    setUsers(updatedUsers);
    
    if (currentUser.id === id) {
      setCurrentUser(prev => ({ ...prev, ...updates }));
    }

    const newLog: AuditLog = {
      id: `log_upd_${Date.now()}`,
      action: updates.role && targetUser && updates.role !== targetUser.role ? 'CHANGE_ROLE' : 'UPDATE_USER',
      actor: `${currentUser.name} (${ROLE_METADATA[currentUser.role]?.label || currentUser.role})`,
      details: `Updated user record for ${targetUser?.name || id}: ${Object.keys(updates).join(', ')}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);
    showToast(`Data pengguna berhasil diperbarui.`);
  };

  const handleChangePassword = (id: string, newPassword: string) => {
    const targetUser = users.find(u => u.id === id);
    const updatedUsers = users.map(u => u.id === id ? { ...u, password: newPassword } : u);
    setUsers(updatedUsers);
    
    if (currentUser.id === id) {
      setCurrentUser(prev => ({ ...prev, password: newPassword }));
    }

    const newLog: AuditLog = {
      id: `log_pwd_${Date.now()}`,
      action: 'RESET_PASSWORD',
      actor: `${currentUser.name} (${ROLE_METADATA[currentUser.role]?.label || currentUser.role})`,
      details: `Reset password credentials for user account "${targetUser?.name || id}" (@${targetUser?.username})`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);
    showToast(`Password pengguna berhasil diubah dan disimpan.`);
  };

  const handleDeleteUser = (id: string) => {
    const targetUser = users.find(u => u.id === id);
    const updatedUsers = users.filter(u => u.id !== id);
    setUsers(updatedUsers);

    const newLog: AuditLog = {
      id: `log_del_${Date.now()}`,
      action: 'DELETE_USER',
      actor: `${currentUser.name} (${ROLE_METADATA[currentUser.role]?.label || currentUser.role})`,
      details: `Deleted user account "${targetUser?.name || id}" (@${targetUser?.username})`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);
    showToast(`Pengguna "${targetUser?.name || id}" berhasil dihapus.`);
  };

  const handleSwitchUser = (selectedUser: AppUser) => {
    setCurrentUser(selectedUser);

    const newLog: AuditLog = {
      id: `log_sw_${Date.now()}`,
      action: 'SWITCH_USER',
      actor: `${selectedUser.name} (${ROLE_METADATA[selectedUser.role]?.label || selectedUser.role})`,
      details: `Simulated authentication session switch to @${selectedUser.username} (${ROLE_METADATA[selectedUser.role]?.label || selectedUser.role})`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);
    showToast(`Berhasil login sebagai ${selectedUser.name} (${ROLE_METADATA[selectedUser.role]?.label || selectedUser.role})`);
  };

  // Global Logout Handler across all user levels
  const handleLogout = () => {
    const prevUser = currentUser;
    const guestUser: AppUser = {
      id: 'usr_guest',
      name: 'Tamu / Guest User',
      username: 'guest',
      email: 'guest@multichat.local',
      role: 'guest',
      status: 'active',
      department: 'General Public',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      createdAt: '2026-01-01',
      lastLogin: 'Baru saja'
    };

    setCurrentUser(guestUser);

    const newLog: AuditLog = {
      id: `log_logout_${Date.now()}`,
      action: 'LOGOUT',
      actor: `${prevUser.name} (${ROLE_METADATA[prevUser.role]?.label || prevUser.role})`,
      details: `User session logged out successfully`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);
    showToast(language === 'en' ? 'You have logged out successfully.' : 'Anda telah berhasil logout. Silakan login kembali.');
    setIsLoginModalOpen(true);
  };

  // Send message simulation
  const handleSendMessage = (conversationId: string, text: string, platform: PlatformId) => {
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      conversationId,
      sender: 'me',
      text,
      platform,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'delivered'
    };

    setMessagesMap(prev => ({
      ...prev,
      [conversationId]: [...(prev[conversationId] || []), newMsg]
    }));

    setConversations(prev => prev.map(c => {
      if (c.id === conversationId) {
        return {
          ...c,
          lastMessage: text,
          lastMessageTimestamp: 'Just now'
        };
      }
      return c;
    }));

    const newLog: AuditLog = {
      id: `log_${Date.now()}`,
      action: 'SEND_MESSAGE',
      actor: `${currentUser.name} (${ROLE_METADATA[currentUser.role]?.label || currentUser.role})`,
      details: `Sent outbound message to conversation ${conversationId} via ${platform}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    // IMPORTANT: sending a WhatsApp/Telegram message must not fabricate a contact reply.
    // A real inbound reply must arrive from the channel webhook/gateway.
  };

  const handleAddConversation = (newConvData: Omit<Conversation, 'id'>, initialMessage?: string) => {
    const newId = `conv_${Date.now()}`;
    const newConv: Conversation = {
      ...newConvData,
      id: newId,
      unreadCount: 0,
      lastMessage: initialMessage || 'Percakapan baru dimulai',
      lastMessageTimestamp: 'Just now',
      userId: currentUser.id
    };
    setConversations(prev => [newConv, ...prev]);

    if (initialMessage) {
      const initialMsgObj: ChatMessage = {
        id: `msg_${Date.now()}`,
        conversationId: newId,
        sender: 'me',
        text: initialMessage,
        platform: newConv.platform,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'delivered'
      };
      setMessagesMap(prev => ({
        ...prev,
        [newId]: [initialMsgObj]
      }));
    }
  };

  const handleDeleteConversation = (id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id));
  };

  const handleToggleStarConversation = (id: string) => {
    setConversations(prev => prev.map(c => c.id === id ? { ...c, isStarred: !c.isStarred } : c));
  };

  const handleDraftWithAI = async (
    context: string,
    callback: (text: string) => void
  ) => {
    setIsAiDrafting(true);

    try {
      // Use the AI provider currently selected in AI Workspace.
      // The old implementation always routed drafts to Gemini, regardless
      // of which AI the user selected.
      const response = await executeAIChat({
        provider: activeAIProvider,
        message: context,
        model: undefined,
        systemPrompt:
          'You are a professional customer-service writing assistant. Rewrite the customer message into a concise, helpful, polite reply. Do not introduce yourself, do not mention the AI provider, and do not add analysis unless the user asks for it.',
        temperature: 0.6
      });

      callback(response.text.trim());
    } catch (error: any) {
      console.error('AI Draft Error:', error);
      showToast(error?.message || 'Provider AI gagal membuat draft.');
      callback('');
    } finally {
      setIsAiDrafting(false);
    }
  };

  const handleToggleConnection = (id: PlatformId) => {
    setIntegrations(prev => prev.map(item => {
      if (item.id === id) {
        const newStatus = item.status === 'connected' ? 'disconnected' : 'connected';
        return {
          ...item,
          status: newStatus,
          details: {
            ...item.details,
            lastActive: newStatus === 'connected' ? 'Just now' : 'Disconnected'
          }
        };
      }
      return item;
    }));

    const newLog: AuditLog = {
      id: `log_${Date.now()}`,
      action: 'CONNECT_INTEGRATION',
      actor: `${currentUser.name} (${ROLE_METADATA[currentUser.role]?.label || currentUser.role})`,
      details: `Toggled connection status for channel ${id}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleUpdateIntegrationDetails = (id: PlatformId, details: any) => {
    setIntegrations(prev => prev.map(i => {
      if (i.id === id) {
        let newLabel = i.accountLabel;
        if (details.identifier) {
          if (id === 'whatsapp_1') newLabel = `${details.identifier} (Primary Instance)`;
          else if (id === 'whatsapp_2') newLabel = `${details.identifier} (Secondary Instance)`;
          else if (id === 'telegram') newLabel = `${details.identifier} (@MultiChatBot)`;
          else newLabel = details.identifier;
        }
        return { 
          ...i, 
          accountLabel: details.accountLabel || newLabel,
          details: { ...i.details, ...details } 
        };
      }
      return i;
    }));
  };

  const handleAddPrompt = (newPromptData: Omit<PromptTemplate, 'id' | 'usageCount' | 'createdAt'>) => {
    const newPrompt: PromptTemplate = {
      ...newPromptData,
      id: `pr_${Date.now()}`,
      usageCount: 0,
      createdAt: 'Just now'
    };
    setPrompts([newPrompt, ...prompts]);
  };

  const handleDeletePrompt = (id: string) => {
    setPrompts(prev => prev.filter(p => p.id !== id));
  };

  const handleToggleFavoritePrompt = (id: string) => {
    setPrompts(prev => prev.map(p => p.id === id ? { ...p, isFavorite: !p.isFavorite } : p));
  };

  return (
    <div className={`flex h-screen w-screen ${theme === 'light' ? 'theme-light bg-slate-50 text-slate-900' : 'bg-slate-950 text-slate-100'} font-sans antialiased overflow-hidden`}>
      
      {/* Toast popup */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white font-bold px-5 py-2.5 rounded-2xl text-xs shadow-2xl flex items-center gap-2 border border-blue-400/30 animate-in fade-in slide-in-from-top-4">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Global Left Sidebar */}
      <Sidebar
        currentView={currentView}
        activePlatformFilter={activePlatformFilter}
        activeAIProvider={activeAIProvider}
        onNavigate={handleNavigate}
        integrations={integrations}
        totalUnreadCount={totalUnreadCount}
        currentUser={currentUser}
        language={language}
        onLogout={handleLogout}
      />

      {/* 2. Main Content View Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        
        {/* Global Topbar */}
        <Topbar
          onOpenCompare={handleOpenAICompare}
          onNavigate={handleNavigate}
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          onClearAllNotifications={handleClearAllNotifications}
          unreadCount={totalUnreadCount}
          theme={theme}
          onToggleTheme={setTheme}
          language={language}
          onToggleLanguage={setLanguage}
          currentUser={currentUser}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
          onLogout={handleLogout}
        />

        {/* Dynamic Page View Router */}
        <main className={`flex-1 min-h-0 overflow-hidden ${theme === 'light' ? 'bg-slate-50' : 'bg-slate-950'}`}>
          
          {/* Dashboard View */}
          {currentView === 'dashboard' && (
            <Dashboard
              conversations={conversations}
              integrations={integrations}
              onNavigate={handleNavigate}
              onOpenQuickCompare={handleOpenAICompare}
              currentUser={currentUser}
            />
          )}

          {/* Unified Inbox View */}
          {currentView === 'inbox' && (
            <UnifiedInbox
              conversations={conversations}
              activePlatformFilter={activePlatformFilter}
              onSendMessage={handleSendMessage}
              messagesMap={messagesMap}
              onToggleStarConversation={handleToggleStarConversation}
              onDraftWithAI={handleDraftWithAI}
              isAiDrafting={isAiDrafting}
              currentUser={currentUser}
              onAddConversation={handleAddConversation}
              onDeleteConversation={handleDeleteConversation}
              integrations={integrations}
              onToggleConnection={handleToggleConnection}
              onUpdateIntegrationDetails={handleUpdateIntegrationDetails}
            />
          )}

          {/* AI Compare View */}
          {currentView === 'ai_compare' && (
            <AIComparePage
              initialPrompt={comparePrompt}
              activeGmailEmail={activeGmailEmail}
              gmailAccounts={gmailAccounts}
              onSelectGmailAccount={handleSelectGmailAccount}
              onAddGmailAccount={handleAddGmailAccount}
              onRemoveGmailAccount={handleRemoveGmailAccount}
              onSendToInbox={(text) => {
                if (conversations[0]) {
                  handleSendMessage(conversations[0].id, text, conversations[0].platform);
                  setCurrentView('inbox');
                }
              }}
            />
          )}

          {/* AI Workspace stays mounted so in-flight requests and history survive provider/page changes. */}
          <div className={currentView === 'ai_workspace' ? 'h-full w-full' : 'hidden'}>
            <AIWorkspacePage
              initialProvider={activeAIProvider}
              currentUser={currentUser}
              threads={aiThreads.filter(t => !t.userId || t.userId === currentUser.id)}
              onSaveThread={handleSaveAIThread}
              onDeleteThread={handleDeleteAIThread}
              activeGmailEmail={activeGmailEmail}
              gmailAccounts={gmailAccounts}
              onSelectGmailAccount={handleSelectGmailAccount}
              onAddGmailAccount={handleAddGmailAccount}
              onRemoveGmailAccount={handleRemoveGmailAccount}
              onNavigateToCompare={handleOpenAICompare}
              onSaveToPrompts={(title, content) => {
                handleAddPrompt({
                  title: `AI: ${title}`,
                  category: 'General AI',
                  content,
                  description: 'Saved output from AI Workspace conversation',
                  tags: ['AI-Saved', 'MultiChat'],
                  isFavorite: true
                });
                showToast('Percakapan AI berhasil disimpan ke Prompt Library.');
              }}
            />
          </div>

          {/* Prompt Library View */}
          {currentView === 'prompt_library' && (
            <PromptLibraryPage
              prompts={prompts}
              onAddPrompt={handleAddPrompt}
              onDeletePrompt={handleDeletePrompt}
              onToggleFavorite={handleToggleFavoritePrompt}
              onRunInCompare={handleOpenAICompare}
              onRunInAIChat={(content) => {
                setCurrentView('ai_workspace');
              }}
            />
          )}

          {/* User Management & Password Settings (RBAC 4 Levels) */}
          {currentView === 'users' && (
            <UsersPage
              users={users}
              currentUser={currentUser}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onChangePassword={handleChangePassword}
              onDeleteUser={handleDeleteUser}
              onSwitchUser={handleSwitchUser}
            />
          )}

          {/* Integrations Hub View */}
          {currentView === 'integrations' && (
            <IntegrationsPage
              integrations={integrations}
              onToggleConnection={handleToggleConnection}
              onUpdateIntegrationDetails={handleUpdateIntegrationDetails}
              activeGmailEmail={activeGmailEmail}
              gmailAccounts={gmailAccounts}
              onSelectGmailAccount={handleSelectGmailAccount}
              onAddGmailAccount={handleAddGmailAccount}
              onRemoveGmailAccount={handleRemoveGmailAccount}
            />
          )}

          {/* Security & Audit Logs View */}
          {currentView === 'security' && (
            <SecurityPage auditLogs={auditLogs} />
          )}

          {/* Files & Media View */}
          {currentView === 'files' && (
            <FilesPage />
          )}

          {/* Settings View */}
          {currentView === 'settings' && (
            <SettingsPage
              integrations={integrations}
              onUpdateIntegrationDetails={handleUpdateIntegrationDetails}
              onToggleConnection={handleToggleConnection}
              theme={theme}
              onToggleTheme={setTheme}
              language={language}
              onToggleLanguage={setLanguage}
            />
          )}

        </main>

      </div>

      {/* Global Login & Switch User Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        users={users}
        currentUser={currentUser}
        onLogin={handleSwitchUser}
      />

    </div>
  );
}
