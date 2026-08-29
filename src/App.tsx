import React, { useState } from 'react';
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
  ConnectedGmailAccount
} from './types';
import { ROLE_METADATA } from './utils/rbac';

export default function App() {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [activePlatformFilter, setActivePlatformFilter] = useState<PlatformId | undefined>(undefined);
  const [activeAIProvider, setActiveAIProvider] = useState<PlatformId>('aistudio');
  const [comparePrompt, setComparePrompt] = useState<string>('');
  const [isAiDrafting, setIsAiDrafting] = useState<boolean>(false);

  // Application State
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [messagesMap, setMessagesMap] = useState<Record<string, ChatMessage[]>>(INITIAL_MESSAGES);
  const [integrations, setIntegrations] = useState<IntegrationAccount[]>(INITIAL_INTEGRATIONS);
  const [prompts, setPrompts] = useState<PromptTemplate[]>(INITIAL_PROMPTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  // Gmail & Google Workspace AI Accounts State
  const [gmailAccounts, setGmailAccounts] = useState<ConnectedGmailAccount[]>(INITIAL_GMAIL_ACCOUNTS);
  const [activeGmailEmail, setActiveGmailEmail] = useState<string>('wahyou.ilahi@gmail.com');

  // User Management State
  const [users, setUsers] = useState<AppUser[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<AppUser>(INITIAL_USERS[0]);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  // Unread badge calculation
  const totalUnreadCount = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);

  // Gmail Account Switcher & Sync Handlers
  const handleSelectGmailAccount = (email: string) => {
    setActiveGmailEmail(email);
    // Update all AI integrations to have connectedGmail = email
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
      actor: `${currentUser.name} (${ROLE_METADATA[currentUser.role].label})`,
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
      connectedServices: ['Google AI Studio (Gemini)', 'ChatGPT (OpenAI)', 'Claude (Anthropic)', 'IA Dola', 'IA Qwen 2.5', 'Gmail AI Sync'],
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

  // User Management Actions
  const handleAddUser = (newUserData: Omit<AppUser, 'id' | 'createdAt' | 'lastLogin'>) => {
    const newUser: AppUser = {
      ...newUserData,
      id: `usr_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      lastLogin: 'Belum login'
    };

    setUsers(prev => [newUser, ...prev]);

    const newLog: AuditLog = {
      id: `log_usr_${Date.now()}`,
      action: 'CREATE_USER',
      actor: `${currentUser.name} (${ROLE_METADATA[currentUser.role].label})`,
      details: `Created new user account "${newUser.name}" (@${newUser.username}) with role: ${ROLE_METADATA[newUser.role].label}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleUpdateUser = (id: string, updates: Partial<AppUser>) => {
    const targetUser = users.find(u => u.id === id);
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    
    if (currentUser.id === id) {
      setCurrentUser(prev => ({ ...prev, ...updates }));
    }

    const newLog: AuditLog = {
      id: `log_upd_${Date.now()}`,
      action: updates.role && targetUser && updates.role !== targetUser.role ? 'CHANGE_ROLE' : 'UPDATE_USER',
      actor: `${currentUser.name} (${ROLE_METADATA[currentUser.role].label})`,
      details: `Updated user record for ${targetUser?.name || id}: ${Object.keys(updates).join(', ')}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleChangePassword = (id: string, newPassword: string) => {
    const targetUser = users.find(u => u.id === id);
    setUsers(prev => prev.map(u => u.id === id ? { ...u, password: newPassword } : u));
    
    if (currentUser.id === id) {
      setCurrentUser(prev => ({ ...prev, password: newPassword }));
    }

    const newLog: AuditLog = {
      id: `log_pwd_${Date.now()}`,
      action: 'RESET_PASSWORD',
      actor: `${currentUser.name} (${ROLE_METADATA[currentUser.role].label})`,
      details: `Reset password credentials for user account "${targetUser?.name || id}" (@${targetUser?.username})`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleDeleteUser = (id: string) => {
    const targetUser = users.find(u => u.id === id);
    setUsers(prev => prev.filter(u => u.id !== id));

    const newLog: AuditLog = {
      id: `log_del_${Date.now()}`,
      action: 'DELETE_USER',
      actor: `${currentUser.name} (${ROLE_METADATA[currentUser.role].label})`,
      details: `Deleted user account "${targetUser?.name || id}" (@${targetUser?.username})`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleSwitchUser = (selectedUser: AppUser) => {
    setCurrentUser(selectedUser);

    const newLog: AuditLog = {
      id: `log_sw_${Date.now()}`,
      action: 'SWITCH_USER',
      actor: `${selectedUser.name} (${ROLE_METADATA[selectedUser.role].label})`,
      details: `Simulated authentication session switch to @${selectedUser.username} (${ROLE_METADATA[selectedUser.role].label})`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);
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

    // Update conversation last message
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

    // Add Audit Log
    const newLog: AuditLog = {
      id: `log_${Date.now()}`,
      action: 'SEND_MESSAGE',
      actor: 'Super Admin',
      details: `Sent outbound message to conversation ${conversationId} via ${platform}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      ipAddress: '103.144.172.84'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    // Simulated contact auto-reply after 2.5s
    setTimeout(() => {
      const replyMsg: ChatMessage = {
        id: `msg_reply_${Date.now()}`,
        conversationId,
        sender: 'them',
        text: `Terima kasih atas informasinya. Pesan ini diterima dan sedang diproses oleh tim operasional OmniDesk.`,
        platform,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'read'
      };

      setMessagesMap(prev => ({
        ...prev,
        [conversationId]: [...(prev[conversationId] || []), replyMsg]
      }));

      setConversations(prev => prev.map(c => {
        if (c.id === conversationId) {
          return {
            ...c,
            lastMessage: replyMsg.text,
            lastMessageTimestamp: 'Just now',
            unreadCount: c.unreadCount + 1
          };
        }
        return c;
      }));
    }, 2500);
  };

  // Star / Favorite conversation
  const handleToggleStarConversation = (id: string) => {
    setConversations(prev => prev.map(c => c.id === id ? { ...c, isStarred: !c.isStarred } : c));
  };

  // Draft with AI using Gemini / AI route
  const handleDraftWithAI = async (context: string, callback: (text: string) => void) => {
    setIsAiDrafting(true);
    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'aistudio',
          message: `Sebagai asisten customer service profesional dan ramah di OmniDesk AI, buatkan draf balasan singkat, solutif, dan profesional untuk pesan berikut: "${context}"`,
          model: 'gemini-3.7-flash',
          temperature: 0.6
        })
      });
      const data = await response.json();
      if (data.success && data.message) {
        callback(data.message.trim());
      } else {
        callback(`Baik, pesan Anda telah kami terima dan kami koordinasikan segera dengan tim teknis kami. Terima kasih atas konfirmasinya!`);
      }
    } catch (e) {
      callback(`Halo, terima kasih telah menghubungi kami. Kami sedang meninjau detail permintaan Anda dan akan segera memberikan pembaruan.`);
    } finally {
      setIsAiDrafting(false);
    }
  };

  // Integration toggle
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
      actor: 'Super Admin',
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
          else if (id === 'telegram') newLabel = `${details.identifier} (@OmniDeskBot)`;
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

  // Prompt Library Actions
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
    <div className="flex h-screen w-screen bg-slate-950 text-slate-100 font-sans antialiased overflow-hidden">
      
      {/* 1. Global Left Sidebar */}
      <Sidebar
        currentView={currentView}
        activePlatformFilter={activePlatformFilter}
        activeAIProvider={activeAIProvider}
        onNavigate={handleNavigate}
        integrations={integrations}
        totalUnreadCount={totalUnreadCount}
        currentUser={currentUser}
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
          currentUser={currentUser}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
        />

        {/* Dynamic Page View Router */}
        <main className="flex-1 min-h-0 overflow-hidden bg-slate-950">
          
          {/* Dashboard View */}
          {currentView === 'dashboard' && (
            <Dashboard
              conversations={conversations}
              integrations={integrations}
              onNavigate={handleNavigate}
              onOpenQuickCompare={handleOpenAICompare}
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
                // Pre-fill last conversation with this text
                if (conversations[0]) {
                  handleSendMessage(conversations[0].id, text, conversations[0].platform);
                  setCurrentView('inbox');
                }
              }}
            />
          )}

          {/* AI Workspace View */}
          {currentView === 'ai_workspace' && (
            <AIWorkspacePage
              initialProvider={activeAIProvider}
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
                  tags: ['AI-Saved', 'OmniDesk'],
                  isFavorite: true
                });
              }}
            />
          )}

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
              activeGmailEmail={activeGmailEmail}
              gmailAccounts={gmailAccounts}
              onSelectGmailAccount={handleSelectGmailAccount}
              onAddGmailAccount={handleAddGmailAccount}
              onRemoveGmailAccount={handleRemoveGmailAccount}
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
