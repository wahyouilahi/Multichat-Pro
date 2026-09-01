import React, { useState } from 'react';
import { 
  Search, Filter, MoreVertical, Phone, Video, 
  Paperclip, Smile, Send, Check, CheckCheck, 
  Star, Pin, Reply, Trash2, Copy, FileText, Image as ImageIcon,
  User, Tag, Plus, Sparkles, ChevronRight, Mic,
  Volume2, Download, AlertCircle, RefreshCw, MessageSquare,
  ShieldCheck, Lock, X, PlusCircle
} from 'lucide-react';
import { Conversation, ChatMessage, PlatformId, AppUser } from '../types';
import { ROLE_METADATA } from '../utils/rbac';
import { downloadFileBlob } from '../utils/downloadHelper';
import { BrandIcon } from '../components/common/BrandIcon';
import { WhatsAppChatWindow } from '../components/chat-windows/WhatsAppChatWindow';
import { TelegramChatWindow } from '../components/chat-windows/TelegramChatWindow';
import { MessengerChatWindow } from '../components/chat-windows/MessengerChatWindow';
import { WhatsAppWebPortal } from '../components/chat-windows/WhatsAppWebPortal';
import { TelegramWebPortal } from '../components/chat-windows/TelegramWebPortal';
import { QrCode, ExternalLink, Unlink, Link2 } from 'lucide-react';
import { IntegrationAccount } from '../types';

interface UnifiedInboxProps {
  conversations: Conversation[];
  activePlatformFilter?: PlatformId;
  onSendMessage: (conversationId: string, text: string, platform: PlatformId) => void;
  messagesMap: Record<string, ChatMessage[]>;
  onToggleStarConversation: (id: string) => void;
  onDraftWithAI: (context: string, callback: (text: string) => void) => void;
  isAiDrafting: boolean;
  currentUser?: AppUser;
  onAddConversation?: (conv: Omit<Conversation, 'id'>, initialMessage?: string) => void;
  onDeleteConversation?: (id: string) => void;
  integrations?: IntegrationAccount[];
  onToggleConnection?: (id: PlatformId) => void;
  onUpdateIntegrationDetails?: (id: PlatformId, details: any) => void;
}

export const UnifiedInbox: React.FC<UnifiedInboxProps> = ({
  conversations = [],
  activePlatformFilter,
  onSendMessage,
  messagesMap = {},
  onToggleStarConversation,
  onDraftWithAI,
  isAiDrafting,
  currentUser,
  onAddConversation,
  onDeleteConversation,
  integrations = [],
  onToggleConnection,
  onUpdateIntegrationDetails
}) => {
  const [selectedConvId, setSelectedConvId] = useState<string>(conversations[0]?.id || '');
  const [filterTab, setFilterTab] = useState<string>(activePlatformFilter ? 'channel' : 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inputText, setInputText] = useState('');
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showRightDossier, setShowRightDossier] = useState(true);
  const [centerMode, setCenterMode] = useState<'chat' | 'portal'>('chat');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);

  // New Chat form state
  const [newContactName, setNewContactName] = useState('');
  const [newContactHandle, setNewContactHandle] = useState('');
  const [newPlatform, setNewPlatform] = useState<PlatformId>('whatsapp_1');
  const [newFirstMessage, setNewFirstMessage] = useState('');
  const [newTags, setNewTags] = useState('Inquiry, VIP');

  // Keep selected conversation aligned if list changes
  const selectedConversation = conversations.find(c => c && c.id === selectedConvId) || conversations[0];
  const messages = (selectedConversation && messagesMap[selectedConversation.id]) || [];

  // Determine active channel connection status
  const effectiveChannelId: PlatformId = activePlatformFilter || (selectedConversation?.platform || 'whatsapp_1');
  const currentChannelIntegration = integrations.find(i => i.id === effectiveChannelId);
  const isCurrentChannelDisconnected = currentChannelIntegration?.status === 'disconnected';

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleReconnectSuccess = (channelId: PlatformId, phoneNumber: string) => {
    if (onToggleConnection && currentChannelIntegration?.status === 'disconnected') {
      onToggleConnection(channelId);
    }
    if (onUpdateIntegrationDetails) {
      onUpdateIntegrationDetails(channelId, {
        identifier: phoneNumber,
        lastActive: 'Just now'
      });
    }
    setCenterMode('chat');
    triggerToast(`Saluran ${getPlatformLabel(channelId)} berhasil dihubungkan ulang dan tersinkronisasi!`);
  };

  const handleDisconnectChannel = (channelId: PlatformId) => {
    if (onToggleConnection) {
      onToggleConnection(channelId);
    }
    setCenterMode('portal');
    triggerToast(`Saluran ${getPlatformLabel(channelId)} telah diputus. Silakan scan barcode baru.`);
  };

  // Filter conversations
  const filteredConversations = conversations.filter(c => {
    if (!c) return false;
    const matchesSearch = c.contactName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (c.tags && c.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
    if (!matchesSearch) return false;

    if (filterTab === 'unread') return c.unreadCount > 0;
    if (filterTab === 'starred') return c.isStarred;
    if (filterTab === 'priority') return c.priority === 'high';
    if (filterTab === 'whatsapp') return c.platformType === 'whatsapp';
    if (filterTab === 'telegram') return c.platformType === 'telegram';
    if (filterTab === 'messenger') return c.platformType === 'messenger';
    if (filterTab === 'channel' && activePlatformFilter) return c.platform === activePlatformFilter;
    return true;
  });

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !selectedConversation) return;

    onSendMessage(selectedConversation.id, inputText, selectedConversation.platform);
    setInputText('');
    setReplyingTo(null);
    setShowEmojiPicker(false);
    setShowAttachMenu(false);
  };

  const handleApplyAiDraft = () => {
    if (!selectedConversation) return;
    const lastThemMsg = [...messages].reverse().find(m => m.sender === 'them')?.text || selectedConversation.lastMessage;
    
    onDraftWithAI(lastThemMsg, (drafted) => {
      setInputText(drafted);
      triggerToast('Draft respons cerdas AI disisipkan ke formulir!');
    });
  };

  const handleCopyMessage = (text: string) => {
    navigator.clipboard.writeText(text);
    triggerToast('Pesan disalin ke clipboard');
  };

  const handleCreateNewChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim()) return;

    const platformType = newPlatform.startsWith('whatsapp') ? 'whatsapp' : newPlatform === 'telegram' ? 'telegram' : 'messenger';

    if (onAddConversation) {
      onAddConversation({
        contactName: newContactName.trim(),
        contactNumberOrHandle: newContactHandle.trim() || '+62 812-0000-0000',
        platform: newPlatform,
        platformType,
        lastMessage: newFirstMessage.trim() || 'Percakapan baru dimulai',
        lastMessageTimestamp: 'Baru saja',
        unreadCount: 0,
        priority: 'medium',
        onlineStatus: 'online',
        isStarred: false,
        tags: newTags.split(',').map(t => t.trim()).filter(Boolean),
        notes: `Dibuat secara privat oleh ${currentUser?.name || 'User'}`,
        verified: true
      }, newFirstMessage.trim());

      triggerToast(`Percakapan baru dengan "${newContactName}" dibuat di ruang privat Anda!`);
      setIsNewChatModalOpen(false);
      setNewContactName('');
      setNewContactHandle('');
      setNewFirstMessage('');
    }
  };

  const handleDeleteActiveChat = () => {
    if (!selectedConversation) return;
    if (confirm(`Apakah Anda yakin ingin menghapus riwayat obrolan dengan "${selectedConversation.contactName}" dari ruang privat Anda?`)) {
      if (onDeleteConversation) {
        onDeleteConversation(selectedConversation.id);
        triggerToast(`Percakapan dengan ${selectedConversation.contactName} berhasil dihapus.`);
      }
    }
  };

  const getPlatformIcon = (type: string, platformId?: string) => {
    return <BrandIcon name={platformId || type} size={15} />;
  };

  const getPlatformLabel = (platform: PlatformId) => {
    switch (platform) {
      case 'whatsapp_1': return 'WhatsApp 1';
      case 'whatsapp_2': return 'WhatsApp 2';
      case 'telegram': return 'Telegram';
      case 'messenger': return 'FB Messenger';
      default: return platform;
    }
  };

  return (
    <div className="flex h-full w-full bg-slate-950 overflow-hidden relative select-none">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles size={14} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 1. LEFT COLUMN: Filterable Conversation List */}
      {/* ---------------------------------------------------- */}
      <div className="w-80 md:w-96 border-r border-slate-800/80 flex flex-col bg-slate-950/60 backdrop-blur-md shrink-0">
        
        {/* User Isolation Security Banner */}
        {currentUser && (
          <div className="bg-slate-900/90 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Lock size={12} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-200 truncate flex items-center gap-1.5">
                  <span>{currentUser.name}</span>
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold border ${ROLE_METADATA[currentUser.role]?.badgeBg || 'bg-blue-500/20'} ${ROLE_METADATA[currentUser.role]?.badgeText || 'text-blue-300'} ${ROLE_METADATA[currentUser.role]?.badgeBorder || 'border-blue-500/30'}`}>
                    {ROLE_METADATA[currentUser.role]?.label || currentUser.role}
                  </span>
                </p>
                <p className="text-[9px] text-slate-400 flex items-center gap-1 truncate">
                  <ShieldCheck size={10} className="text-emerald-400" />
                  <span>Riwayat chat terisolasi privat (@{currentUser.username})</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsNewChatModalOpen(true)}
              className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white shadow-sm flex items-center gap-1 text-[11px] font-semibold cursor-pointer shrink-0 transition-colors"
              title="Mulai Percakapan Baru"
              id="btn-inbox-new-chat"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">Chat Baru</span>
            </button>
          </div>
        )}

        {/* Header & Search */}
        <div className="p-4 border-b border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <MessageSquare size={18} className="text-blue-400" />
              Unified Inbox
            </h2>
            <span className="text-[11px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-mono">
              {filteredConversations.length} obrolan
            </span>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kontak, pesan, tag..." 
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
              id="inbox-search-conversations"
            />
          </div>

          {/* Filter Chips & Portal Sync Mode Toggle */}
          <div className="flex items-center justify-between gap-1.5 pb-1">
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar text-[11px]">
              {[
                { id: 'all', label: 'Semua' },
                { id: 'unread', label: 'Belum Dibaca' },
                { id: 'whatsapp', label: 'WhatsApp' },
                { id: 'telegram', label: 'Telegram' },
                { id: 'messenger', label: 'Messenger' },
                { id: 'starred', label: 'Berbintang' },
                { id: 'priority', label: 'Prioritas' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setFilterTab(tab.id);
                    setCenterMode('chat');
                  }}
                  className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer ${
                    filterTab === tab.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Direct Web Portal QR Sync Toggle */}
            <button
              onClick={() => setCenterMode(centerMode === 'portal' ? 'chat' : 'portal')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                centerMode === 'portal'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
              }`}
              title="Buka Layar Scan QR Code & Pairing Handphone"
            >
              <QrCode size={13} />
              <span>{centerMode === 'portal' ? 'Buka Chat' : 'Scan QR'}</span>
            </button>
          </div>

          {/* Disconnected Channel Alert Banner */}
          {isCurrentChannelDisconnected && (
            <div 
              onClick={() => setCenterMode('portal')}
              className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center justify-between gap-2 text-rose-300 text-xs cursor-pointer hover:bg-rose-500/20 transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping shrink-0" />
                <span className="truncate">
                  Saluran <strong>{getPlatformLabel(effectiveChannelId)}</strong> terputus (Disconnected).
                </span>
              </div>
              <span className="text-[11px] font-bold underline shrink-0 flex items-center gap-1">
                <QrCode size={12} />
                <span>Scan Ulang</span>
              </span>
            </div>
          )}
        </div>

        {/* Conversation Items List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40 scrollbar-thin scrollbar-thumb-slate-800">
          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 mx-auto flex items-center justify-center text-slate-400">
                <Lock size={20} className="text-blue-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-300">Belum ada obrolan di akun ini</p>
                <p className="text-[11px] text-slate-400 mt-1 max-w-[200px] mx-auto leading-relaxed">
                  Ruang pesan diisolasi khusus untuk akun Anda. Klik tombol di bawah untuk membuat percakapan baru.
                </p>
              </div>
              <button
                onClick={() => setIsNewChatModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-md"
              >
                <Plus size={14} />
                <span>Mulai Chat Baru</span>
              </button>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isSelected = selectedConversation?.id === conv.id;
              return (
                <div
                  key={conv.id}
                  onClick={() => setSelectedConvId(conv.id)}
                  className={`p-3.5 flex items-start gap-3 cursor-pointer transition-all ${
                    isSelected 
                      ? 'bg-slate-900 border-l-4 border-l-blue-600 shadow-inner' 
                      : 'hover:bg-slate-900/60'
                  }`}
                  id={`conv-item-${conv.id}`}
                >
                  {/* Avatar with Platform Badge & Online status */}
                  <div className="relative shrink-0 mt-0.5">
                    <img 
                      src={conv.contactAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
                      alt={conv.contactName} 
                      className="w-10 h-10 rounded-full object-cover border border-slate-700 shadow-sm"
                    />
                    
                    {/* Platform Badge */}
                    <div className="absolute -bottom-1 -right-1 bg-slate-950 p-0.5 rounded-full shadow">
                      {getPlatformIcon(conv.platformType, conv.platform)}
                    </div>

                    {/* Online status indicator */}
                    {conv.onlineStatus === 'online' && (
                      <span className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-slate-950" />
                    )}
                  </div>

                  {/* Conversation Meta */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <h4 className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                        <span className="truncate">{conv.contactName}</span>
                        {conv.priority === 'high' && (
                          <span className="text-[9px] bg-rose-500/20 text-rose-400 font-bold px-1.5 py-0.2 rounded shrink-0">
                            High
                          </span>
                        )}
                      </h4>
                      <span className="text-[10px] text-slate-400 shrink-0 ml-1">
                        {conv.lastMessageTimestamp}
                      </span>
                    </div>

                    <p className={`text-[11px] truncate leading-tight ${
                      conv.unreadCount > 0 ? 'text-slate-200 font-semibold' : 'text-slate-400'
                    }`}>
                      {conv.lastMessage}
                    </p>

                    {/* Bottom Tags & Badges */}
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono truncate max-w-[90px]">
                          {getPlatformLabel(conv.platform)}
                        </span>
                        {conv.tags && conv.tags[0] && (
                          <span className="text-[9px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded truncate max-w-[80px]">
                            {conv.tags[0]}
                          </span>
                        )}
                      </div>

                      {conv.unreadCount > 0 && (
                        <span className="w-4 h-4 bg-emerald-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shrink-0 shadow-sm">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* 2. CENTER COLUMN: Authentic Platform Chat Window or Portal */}
      {/* ---------------------------------------------------- */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-950 relative overflow-hidden">
        
        {(isCurrentChannelDisconnected || centerMode === 'portal') ? (
          effectiveChannelId === 'telegram' ? (
            <TelegramWebPortal
              onOpenUnifiedChat={() => setCenterMode('chat')}
              currentUser={currentUser}
              isDisconnected={isCurrentChannelDisconnected}
              onSyncSuccess={(phone) => handleReconnectSuccess('telegram', phone)}
            />
          ) : effectiveChannelId === 'whatsapp_2' ? (
            <WhatsAppWebPortal
              instanceId="whatsapp_2"
              instanceName="WhatsApp #2"
              onOpenUnifiedChat={() => setCenterMode('chat')}
              currentUser={currentUser}
              isDisconnected={isCurrentChannelDisconnected}
              onSyncSuccess={(phone) => handleReconnectSuccess('whatsapp_2', phone)}
            />
          ) : (
            <WhatsAppWebPortal
              instanceId="whatsapp_1"
              instanceName="WhatsApp #1"
              onOpenUnifiedChat={() => setCenterMode('chat')}
              currentUser={currentUser}
              isDisconnected={isCurrentChannelDisconnected}
              onSyncSuccess={(phone) => handleReconnectSuccess('whatsapp_1', phone)}
            />
          )
        ) : selectedConversation ? (
          <>
            {selectedConversation.platformType === 'whatsapp' && (
              <WhatsAppChatWindow
                conversation={selectedConversation}
                messages={messages}
                currentUser={currentUser}
                onSendMessage={onSendMessage}
                onToggleStar={onToggleStarConversation}
                onDeleteChat={handleDeleteActiveChat}
                onToggleDossier={() => setShowRightDossier(!showRightDossier)}
                showDossier={showRightDossier}
                onDraftWithAI={onDraftWithAI}
                isAiDrafting={isAiDrafting}
                onShowToast={triggerToast}
              />
            )}

            {selectedConversation.platformType === 'telegram' && (
              <TelegramChatWindow
                conversation={selectedConversation}
                messages={messages}
                currentUser={currentUser}
                onSendMessage={onSendMessage}
                onToggleStar={onToggleStarConversation}
                onDeleteChat={handleDeleteActiveChat}
                onToggleDossier={() => setShowRightDossier(!showRightDossier)}
                showDossier={showRightDossier}
                onDraftWithAI={onDraftWithAI}
                isAiDrafting={isAiDrafting}
                onShowToast={triggerToast}
              />
            )}

            {selectedConversation.platformType === 'messenger' && (
              <MessengerChatWindow
                conversation={selectedConversation}
                messages={messages}
                currentUser={currentUser}
                onSendMessage={onSendMessage}
                onToggleStar={onToggleStarConversation}
                onDeleteChat={handleDeleteActiveChat}
                onToggleDossier={() => setShowRightDossier(!showRightDossier)}
                showDossier={showRightDossier}
                onDraftWithAI={onDraftWithAI}
                isAiDrafting={isAiDrafting}
                onShowToast={triggerToast}
              />
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center text-blue-400 shadow-xl">
              <Lock size={28} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">Ruang Obrolan Terisolasi</h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1 leading-relaxed">
                Anda masuk sebagai <strong>{currentUser?.name}</strong>. Riwayat chat pengguna lain dienkripsi dan tidak dapat diakses dari akun ini.
              </p>
            </div>
            <button
              onClick={() => setIsNewChatModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg flex items-center gap-2"
            >
              <Plus size={16} />
              <span>Mulai Chat Baru Sekarang</span>
            </button>
          </div>
        )}

      </div>

      {/* ---------------------------------------------------- */}
      {/* 3. RIGHT COLUMN: Contact Dossier & Channel Details */}
      {/* ---------------------------------------------------- */}
      {showRightDossier && selectedConversation && (
        <div className="w-72 lg:w-80 border-l border-slate-800/80 bg-slate-950/80 backdrop-blur-md p-6 overflow-y-auto hidden lg:flex flex-col justify-between shrink-0 scrollbar-thin scrollbar-thumb-slate-800">
          <div className="space-y-6">
            
            {/* Header / Avatar Profile */}
            <div className="text-center">
              <div className="relative inline-block mx-auto mb-3">
                <img 
                  src={selectedConversation.contactAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
                  alt={selectedConversation.contactName} 
                  className="w-20 h-20 rounded-full object-cover border-2 border-slate-700 shadow-xl"
                />
                <div className="absolute -bottom-1 -right-1 bg-slate-900 p-1 rounded-full shadow">
                  {getPlatformIcon(selectedConversation.platformType, selectedConversation.platform)}
                </div>
              </div>

              <h3 className="text-sm font-bold text-white flex items-center justify-center gap-1.5">
                {selectedConversation.contactName}
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                {selectedConversation.contactNumberOrHandle}
              </p>
              <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold">
                <ShieldCheck size={12} />
                <span>Privat untuk {currentUser?.name}</span>
              </div>
            </div>

            {/* Platform Details Card */}
            <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-2xl space-y-2.5 text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Channel Gateway
              </span>
              <div className="flex items-center justify-between text-slate-200">
                <span className="text-slate-400">Akun Gateway:</span>
                <span className="font-semibold">{getPlatformLabel(selectedConversation.platform)}</span>
              </div>
              <div className="flex items-center justify-between text-slate-200">
                <span className="text-slate-400">Status Sesi:</span>
                <span className="flex items-center gap-1.5 font-semibold">
                  <span className={`w-2 h-2 rounded-full ${
                    currentChannelIntegration?.status === 'connected' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                  }`} />
                  <span className={currentChannelIntegration?.status === 'connected' ? 'text-emerald-400' : 'text-rose-400'}>
                    {currentChannelIntegration?.status === 'connected' ? 'Connected' : 'Disconnected'}
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-200">
                <span className="text-slate-400">Tingkat Prioritas:</span>
                <span className={`font-semibold capitalize ${
                  selectedConversation.priority === 'high' ? 'text-rose-400' : 'text-slate-300'
                }`}>
                  {selectedConversation.priority}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-200 pt-1 border-t border-slate-800">
                <span className="text-slate-400">Operator Sesi:</span>
                <span className="font-semibold text-blue-400">{currentUser?.name || 'Active User'}</span>
              </div>

              {/* Gateway Connect / Disconnect Action Button */}
              <div className="pt-2">
                {currentChannelIntegration?.status === 'connected' ? (
                  <button
                    type="button"
                    onClick={() => handleDisconnectChannel(selectedConversation.platform)}
                    className="w-full py-2 px-3 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Unlink size={13} />
                    <span>Putuskan Sambungan Gateway</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCenterMode('portal')}
                    className="w-full py-2 px-3 rounded-xl border border-emerald-500/30 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <QrCode size={13} />
                    <span>Scan Barcode Baru</span>
                  </button>
                )}
              </div>
            </div>

            {/* Tags Management */}
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-2">
                Tag Kontak
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedConversation.tags && selectedConversation.tags.map((tag) => (
                  <span 
                    key={tag}
                    className="text-[11px] bg-blue-600/10 text-blue-400 border border-blue-500/20 px-2.5 py-1 rounded-lg font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Internal CRM Notes */}
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-2">
                Catatan Internal
              </span>
              <div className="p-3 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-slate-300 leading-relaxed italic">
                "{selectedConversation.notes || 'Belum ada catatan untuk kontak ini.'}"
              </div>
            </div>

            {/* Action Delete */}
            <button
              onClick={handleDeleteActiveChat}
              className="w-full py-2 px-3 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 size={14} />
              <span>Hapus Obrolan Ini</span>
            </button>

          </div>

          <div className="pt-4 border-t border-slate-800 text-center">
            <button 
              onClick={() => triggerToast(`Sinkronisasi pesan kontak ${selectedConversation.contactName} berhasil diperbarui.`)}
              className="text-xs text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1.5 w-full py-1 cursor-pointer"
            >
              <RefreshCw size={12} />
              <span>Sinkronkan Status Gateway</span>
            </button>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 4. MODAL: Create New Private Conversation */}
      {/* ---------------------------------------------------- */}
      {isNewChatModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
                  <PlusCircle size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Mulai Obrolan Baru</h3>
                  <p className="text-[11px] text-slate-400">Ruang obrolan baru akan diisolasi untuk akun Anda</p>
                </div>
              </div>
              <button 
                onClick={() => setIsNewChatModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateNewChat} className="p-5 space-y-4 text-xs">
              
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Nama Kontak / Instansi *</label>
                <input
                  type="text"
                  required
                  placeholder="Misal: PT Borneo Energy / Pak Agus"
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Nomor / Username</label>
                  <input
                    type="text"
                    placeholder="+62 812-xxxx / @handle"
                    value={newContactHandle}
                    onChange={(e) => setNewContactHandle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Saluran Gateway *</label>
                  <select
                    value={newPlatform}
                    onChange={(e) => setNewPlatform(e.target.value as PlatformId)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="whatsapp_1">WhatsApp 1</option>
                    <option value="whatsapp_2">WhatsApp 2</option>
                    <option value="telegram">Telegram</option>
                    <option value="messenger">FB Messenger</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Pesan Awal (Opsional)</label>
                <textarea
                  rows={2}
                  placeholder="Ketik pesan pembuka atau pertanyaan teknis..."
                  value={newFirstMessage}
                  onChange={(e) => setNewFirstMessage(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tag Kontak (Pisahkan dengan koma)</label>
                <input
                  type="text"
                  placeholder="Lead, CCTV Proyek, Urgent"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsNewChatModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-lg"
                >
                  Buat Percakapan
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
