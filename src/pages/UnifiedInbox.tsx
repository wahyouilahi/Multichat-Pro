import React, { useState } from 'react';
import { 
  Search, Filter, MoreVertical, Phone, Video, 
  Paperclip, Smile, Send, Check, CheckCheck, 
  MessageCircle, Send as TelegramIcon, Globe,
  Star, Pin, Reply, Trash2, Copy, FileText,
  User, Tag, Plus, Sparkles, ChevronRight, Mic,
  Volume2, Download, AlertCircle, RefreshCw, MessageSquare,
  ShieldCheck, Lock, X, PlusCircle
} from 'lucide-react';
import { Conversation, ChatMessage, PlatformId, AppUser } from '../types';
import { ROLE_METADATA } from '../utils/rbac';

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
  onDeleteConversation
}) => {
  const [selectedConvId, setSelectedConvId] = useState<string>(conversations[0]?.id || '');
  const [filterTab, setFilterTab] = useState<string>(activePlatformFilter ? 'channel' : 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inputText, setInputText] = useState('');
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showRightDossier, setShowRightDossier] = useState(true);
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

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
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
    if (type === 'whatsapp') {
      return <MessageCircle size={14} className={platformId === 'whatsapp_2' ? 'text-green-400' : 'text-emerald-400'} />;
    }
    if (type === 'telegram') return <TelegramIcon size={14} className="text-sky-400" />;
    return <Globe size={14} className="text-indigo-400" />;
  };

  const getPlatformLabel = (platform: PlatformId) => {
    switch (platform) {
      case 'whatsapp_1': return 'WhatsApp 1';
      case 'whatsapp_2': return 'WhatsApp 2';
      case 'telegram': return 'Telegram Bot';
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
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${ROLE_METADATA[currentUser.role].badgeClass}`}>
                    {ROLE_METADATA[currentUser.role].label}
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

          {/* Filter Chips */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[11px]">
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
                onClick={() => setFilterTab(tab.id)}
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
      {/* 2. CENTER COLUMN: Active Chat Window & Composer */}
      {/* ---------------------------------------------------- */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-950 relative">
        
        {selectedConversation ? (
          <>
            {/* Chat Window Header */}
            <div className="h-16 px-6 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md flex items-center justify-between z-10 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <img 
                    src={selectedConversation.contactAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
                    alt={selectedConversation.contactName} 
                    className="w-10 h-10 rounded-full object-cover border border-slate-700"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-slate-900 p-0.5 rounded-full">
                    {getPlatformIcon(selectedConversation.platformType, selectedConversation.platform)}
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white truncate">
                      {selectedConversation.contactName}
                    </h3>
                    <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.2 rounded-full">
                      {getPlatformLabel(selectedConversation.platform)}
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-400 font-medium flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {selectedConversation.onlineStatus === 'online' ? 'Online di Gateway' : 'Terakhir aktif baru-baru ini'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-slate-400">
                {/* AI Quick Response Trigger */}
                <button
                  onClick={handleApplyAiDraft}
                  disabled={isAiDrafting}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600/30 to-blue-600/30 border border-purple-500/30 text-purple-300 hover:text-purple-200 text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
                  title="Generate Smart Reply using Gemini & Claude"
                  id="btn-inbox-ai-draft"
                >
                  <Sparkles size={14} className={isAiDrafting ? 'animate-spin' : ''} />
                  <span className="hidden sm:inline">Draft dengan AI</span>
                </button>

                <button 
                  onClick={() => onToggleStarConversation(selectedConversation.id)}
                  className={`p-2 rounded-lg hover:bg-slate-800 transition-colors ${
                    selectedConversation.isStarred ? 'text-yellow-400' : 'text-slate-400 hover:text-white'
                  }`}
                  title="Tandai Berbintang"
                >
                  <Star size={16} fill={selectedConversation.isStarred ? 'currentColor' : 'none'} />
                </button>

                <button 
                  onClick={handleDeleteActiveChat}
                  className="p-2 rounded-lg hover:bg-rose-500/20 hover:text-rose-400 text-slate-400 transition-colors"
                  title="Hapus Percakapan"
                >
                  <Trash2 size={16} />
                </button>

                <button 
                  onClick={() => setShowRightDossier(!showRightDossier)}
                  className={`p-2 rounded-lg hover:bg-slate-800 transition-colors ${
                    showRightDossier ? 'text-blue-400 bg-slate-900' : 'text-slate-400 hover:text-white'
                  }`}
                  title="Detail Kontak"
                >
                  <User size={16} />
                </button>
              </div>
            </div>

            {/* Message Stream Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-950/90 scrollbar-thin scrollbar-thumb-slate-800">
              
              {/* Channel Gateway Notification Banner */}
              <div className="flex justify-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-[11px] text-slate-400 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Terhubung via {getPlatformLabel(selectedConversation.platform)} • Terisolasi Khusus untuk @{currentUser?.username || 'user'}</span>
                </div>
              </div>

              {messages.map((msg) => {
                const isMe = msg.sender === 'me';
                return (
                  <div 
                    key={msg.id} 
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'} group`}
                    id={`msg-bubble-${msg.id}`}
                  >
                    <div className={`max-w-[85%] sm:max-w-[70%] rounded-2xl p-4 text-xs shadow-md relative transition-all ${
                      isMe 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-slate-900 text-slate-200 border border-slate-800 rounded-tl-none'
                    }`}>
                      
                      {/* Reply Quote Header if any */}
                      {msg.replyTo && (
                        <div className="mb-2 p-2 rounded-lg bg-black/20 border-l-2 border-white/60 text-[11px]">
                          <span className="font-bold opacity-80 block">{msg.replyTo.senderName}</span>
                          <span className="opacity-70 line-clamp-1">{msg.replyTo.text}</span>
                        </div>
                      )}

                      {/* Message Text */}
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                      {/* Attachments if any */}
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {msg.attachments.map((att) => (
                            <div 
                              key={att.id}
                              className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-950/40 border border-white/10"
                            >
                              <div className="p-2 bg-blue-500/20 text-blue-300 rounded-lg">
                                <FileText size={16} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-[11px] truncate">{att.name}</p>
                                <span className="text-[10px] opacity-70">{att.size || 'Lampiran'}</span>
                              </div>
                              <button 
                                onClick={() => triggerToast(`Mengunduh dokumen ${att.name}...`)}
                                className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300"
                                title="Unduh Dokumen"
                              >
                                <Download size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Message Footer Meta (Time & Receipt Status) */}
                      <div className={`text-[10px] mt-1.5 flex items-center justify-end gap-1 ${
                        isMe ? 'text-blue-200' : 'text-slate-400'
                      }`}>
                        <span>{msg.timestamp}</span>
                        {isMe && (
                          <span>
                            {msg.status === 'read' ? <CheckCheck size={14} className="text-cyan-300" /> : <Check size={14} />}
                          </span>
                        )}
                      </div>

                      {/* Message Action Menu on Hover */}
                      <div className="absolute -top-3 right-2 hidden group-hover:flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg px-1.5 py-0.5 shadow-xl text-slate-300">
                        <button 
                          onClick={() => setReplyingTo(msg)}
                          className="p-1 hover:text-white"
                          title="Balas"
                        >
                          <Reply size={12} />
                        </button>
                        <button 
                          onClick={() => handleCopyMessage(msg.text)}
                          className="p-1 hover:text-white"
                          title="Salin Pesan"
                        >
                          <Copy size={12} />
                        </button>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reply Quote Preview */}
            {replyingTo && (
              <div className="px-6 py-2 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <Reply size={14} className="text-blue-400 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-blue-400 font-bold block truncate">
                      Membalas ke {replyingTo.sender === 'me' ? 'Anda' : selectedConversation.contactName}
                    </span>
                    <span className="text-slate-400 text-[11px] truncate block">
                      {replyingTo.text}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => setReplyingTo(null)}
                  className="text-slate-400 hover:text-white text-xs px-2 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Message Input Composer */}
            <div className="p-4 bg-slate-950/90 border-t border-slate-800/80 shrink-0">
              <form onSubmit={handleSend} className="space-y-2">
                <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 focus-within:border-blue-500/80 rounded-2xl px-3 py-2 transition-all shadow-inner relative">
                  
                  {/* Emoji Trigger */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className="p-1.5 text-slate-400 hover:text-white transition-colors"
                      title="Emojis"
                    >
                      <Smile size={18} />
                    </button>

                    {showEmojiPicker && (
                      <div className="absolute bottom-10 left-0 bg-slate-900 border border-slate-800 rounded-2xl p-3 shadow-2xl z-50 flex gap-2 flex-wrap w-60 animate-in fade-in">
                        {['👍', '🙏', '✅', '🔥', '👋', '😊', '⚡', '📊', '🤝', '💯'].map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                              setInputText(prev => prev + emoji);
                              setShowEmojiPicker(false);
                            }}
                            className="text-lg hover:scale-125 transition-transform p-1"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Attachment Trigger */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowAttachMenu(!showAttachMenu)}
                      className="p-1.5 text-slate-400 hover:text-white transition-colors"
                      title="Tambah Lampiran"
                    >
                      <Paperclip size={18} />
                    </button>

                    {showAttachMenu && (
                      <div className="absolute bottom-10 left-0 bg-slate-900 border border-slate-800 rounded-2xl p-2 shadow-2xl z-50 w-48 space-y-1 animate-in fade-in">
                        <button
                          type="button"
                          onClick={() => {
                            triggerToast('Simulasi Dokumen PDF dilampirkan');
                            setShowAttachMenu(false);
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-2"
                        >
                          <FileText size={14} className="text-blue-400" />
                          <span>Dokumen PDF/Word</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            triggerToast('Simulasi Gambar/Foto dilampirkan');
                            setShowAttachMenu(false);
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-2"
                        >
                          <Globe size={14} className="text-emerald-400" />
                          <span>Foto & Media</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Text Input */}
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={`Ketik balasan untuk ${selectedConversation.contactName} (${getPlatformLabel(selectedConversation.platform)})...`}
                    className="flex-1 bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none px-2"
                    id="input-inbox-reply"
                  />

                  {/* Mic Voice simulator */}
                  <button
                    type="button"
                    onClick={() => triggerToast('Fitur Voice Note Audio Simulator Aktif')}
                    className="p-1.5 text-slate-400 hover:text-white transition-colors"
                    title="Voice Memo"
                  >
                    <Mic size={18} />
                  </button>

                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={!inputText.trim()}
                    className="p-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white transition-all shadow-md cursor-pointer"
                    id="btn-send-message"
                    title="Kirim Pesan"
                  >
                    <Send size={16} />
                  </button>
                </div>
              </form>
            </div>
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
            <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-2xl space-y-2 text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Channel Gateway
              </span>
              <div className="flex items-center justify-between text-slate-200">
                <span className="text-slate-400">Akun Gateway:</span>
                <span className="font-semibold">{getPlatformLabel(selectedConversation.platform)}</span>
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
                    <option value="telegram">Telegram Bot</option>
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
