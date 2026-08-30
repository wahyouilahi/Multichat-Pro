import React, { useState } from 'react';
import { 
  Phone, Video, Search, MoreVertical, Paperclip, Smile, Send, 
  Mic, Check, CheckCheck, Lock, Sparkles, Star, Download,
  FileText, Image as ImageIcon, CornerDownRight, X, Reply,
  User, Camera, Contact, BarChart2, ShieldCheck, Heart, ThumbsUp
} from 'lucide-react';
import { Conversation, ChatMessage, AppUser, PlatformId } from '../../types';
import { PlatformEmojiDrawer } from './PlatformEmojiDrawer';
import { downloadFileBlob } from '../../utils/downloadHelper';

interface WhatsAppChatWindowProps {
  conversation: Conversation;
  messages: ChatMessage[];
  currentUser?: AppUser;
  onSendMessage: (conversationId: string, text: string, platform: PlatformId) => void;
  onToggleStar: (conversationId: string) => void;
  onDeleteChat?: () => void;
  onToggleDossier?: () => void;
  showDossier?: boolean;
  onDraftWithAI?: (context: string, callback: (text: string) => void) => void;
  isAiDrafting?: boolean;
  onShowToast?: (msg: string) => void;
}

export const WhatsAppChatWindow: React.FC<WhatsAppChatWindowProps> = ({
  conversation,
  messages = [],
  currentUser,
  onSendMessage,
  onToggleStar,
  onDeleteChat,
  onToggleDossier,
  showDossier,
  onDraftWithAI,
  isAiDrafting,
  onShowToast = (_msg: string) => {}
}) => {
  const [inputText, setInputText] = useState('');
  const [showEmojiDrawer, setShowEmojiDrawer] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [hoveredMsgId, setHoveredMsgId] = useState<string | null>(null);
  const [reactionsMap, setReactionsMap] = useState<Record<string, string[]>>({});

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    onSendMessage(conversation.id, inputText.trim(), conversation.platform);
    setInputText('');
    setReplyingTo(null);
    setShowEmojiDrawer(false);
    setShowAttachMenu(false);
  };

  const handleSelectEmoji = (emoji: string) => {
    setInputText(prev => prev + emoji);
  };

  const handleAddReaction = (msgId: string, emoji: string) => {
    setReactionsMap(prev => {
      const current = prev[msgId] || [];
      if (current.includes(emoji)) return prev;
      return { ...prev, [msgId]: [...current, emoji] };
    });
    onShowToast(`Reaksi ${emoji} ditambahkan`);
  };

  const handleSelectSticker = (stk: { url: string; emoji: string; label: string }) => {
    onSendMessage(conversation.id, `[Sticker: ${stk.label}] ${stk.emoji}`, conversation.platform);
    setShowEmojiDrawer(false);
    onShowToast(`Stiker "${stk.label}" terkirim`);
  };

  const handleAiDraft = () => {
    if (!onDraftWithAI) return;
    const lastMsg = [...messages].reverse().find(m => m.sender === 'them')?.text || conversation.lastMessage;
    onDraftWithAI(lastMsg, (drafted) => {
      setInputText(drafted);
      onShowToast('Draft pesan WhatsApp otomatis disiapkan AI!');
    });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0b141a] text-slate-100 relative select-none overflow-hidden font-sans">
      
      {/* ---------------------------------------------------- */}
      {/* 1. WHATSAPP WEB AUTHENTIC TOP HEADER (#202c33) */}
      {/* ---------------------------------------------------- */}
      <div className="h-16 px-4 bg-[#202c33] border-b border-[#2a3942] flex items-center justify-between z-20 shrink-0">
        
        {/* Contact Info & Avatar */}
        <div 
          onClick={onToggleDossier}
          className="flex items-center gap-3.5 cursor-pointer min-w-0"
        >
          <div className="relative shrink-0">
            <img 
              src={conversation.contactAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'} 
              alt={conversation.contactName}
              className="w-10 h-10 rounded-full object-cover border border-[#2a3942]"
            />
            {conversation.onlineStatus === 'online' && (
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#00a884] border-2 border-[#202c33]" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-[#e9edef] truncate">
                {conversation.contactName}
              </h3>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#00a884]/20 text-[#00a884] border border-[#00a884]/30 shrink-0">
                WhatsApp
              </span>
            </div>
            <p className="text-[11px] text-[#8696a0] truncate">
              {conversation.onlineStatus === 'online' ? 'online' : 'terakhir dilihat hari ini pukul 14:28'}
            </p>
          </div>
        </div>

        {/* WhatsApp Header Actions */}
        <div className="flex items-center gap-1 sm:gap-2 text-[#aebac1]">
          
          {/* AI Quick Reply Assistant */}
          {onDraftWithAI && (
            <button
              type="button"
              onClick={handleAiDraft}
              disabled={isAiDrafting}
              className="px-2.5 py-1.5 rounded-lg bg-[#00a884]/20 hover:bg-[#00a884]/30 border border-[#00a884]/40 text-[#00a884] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer mr-1"
              title="Draft balasan dengan AI"
            >
              <Sparkles size={13} className={isAiDrafting ? 'animate-spin' : ''} />
              <span className="hidden md:inline">AI Draft</span>
            </button>
          )}

          <button 
            type="button"
            onClick={() => onShowToast('Panggilan video WhatsApp dimulai...')}
            className="p-2 rounded-full hover:bg-[#374248] transition-colors cursor-pointer" 
            title="Panggilan Video"
          >
            <Video size={18} />
          </button>

          <button 
            type="button"
            onClick={() => onShowToast('Panggilan suara WhatsApp dimulai...')}
            className="p-2 rounded-full hover:bg-[#374248] transition-colors cursor-pointer" 
            title="Panggilan Suara"
          >
            <Phone size={18} />
          </button>

          <button 
            type="button"
            onClick={() => onShowToast('Mode cari pesan WhatsApp aktif')}
            className="p-2 rounded-full hover:bg-[#374248] transition-colors cursor-pointer" 
            title="Cari Pesan"
          >
            <Search size={18} />
          </button>

          {/* WhatsApp 3-dots Menu */}
          <div className="relative">
            <button 
              type="button"
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className="p-2 rounded-full hover:bg-[#374248] transition-colors cursor-pointer" 
              title="Menu Opsi"
            >
              <MoreVertical size={18} />
            </button>

            {showMoreMenu && (
              <div className="absolute right-0 top-11 w-52 bg-[#233138] border border-[#2a3942] rounded-xl shadow-2xl py-2 z-50 text-xs text-[#d1d7db] animate-in fade-in">
                <button
                  type="button"
                  onClick={() => {
                    if (onToggleDossier) onToggleDossier();
                    setShowMoreMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-[#182229] flex items-center gap-2.5"
                >
                  <User size={14} />
                  <span>Info Kontak</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleStar(conversation.id);
                    setShowMoreMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-[#182229] flex items-center gap-2.5"
                >
                  <Star size={14} className={conversation.isStarred ? 'text-amber-400' : ''} />
                  <span>{conversation.isStarred ? 'Hapus Bintang' : 'Beri Bintang'}</span>
                </button>
                <div className="h-px bg-[#2a3942] my-1" />
                <button
                  type="button"
                  onClick={() => {
                    if (onDeleteChat) onDeleteChat();
                    setShowMoreMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-[#182229] text-rose-400 flex items-center gap-2.5"
                >
                  <X size={14} />
                  <span>Bersihkan Chat</span>
                </button>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* ---------------------------------------------------- */}
      {/* 2. WHATSAPP CHAT STREAM WITH DOODLE WALLPAPER */}
      {/* ---------------------------------------------------- */}
      <div 
        className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3 relative z-10 scrollbar-thin scrollbar-thumb-[#374248]"
        style={{
          backgroundColor: '#0b141a',
          backgroundImage: `radial-gradient(#182229 1px, transparent 1px), radial-gradient(#182229 1px, #0b141a 1px)`,
          backgroundSize: '24px 24px',
          backgroundPosition: '0 0, 12px 12px'
        }}
      >
        
        {/* End-to-End Encryption Yellow Badge */}
        <div className="flex justify-center my-2">
          <div className="max-w-md bg-[#182229] border border-[#2a3942] text-[#ffd279] px-4 py-2 rounded-xl text-[11px] text-center shadow-md flex items-center gap-2 leading-relaxed">
            <Lock size={14} className="shrink-0 text-[#ffd279]" />
            <span>Pesan dan panggilan terenkripsi secara end-to-end. Tidak seorang pun di luar chat ini, termasuk WhatsApp, yang dapat membaca atau mendengarkannya.</span>
          </div>
        </div>

        {/* Date Stamp Separator */}
        <div className="flex justify-center my-2">
          <span className="bg-[#182229] text-[#8696a0] text-[10px] uppercase font-bold tracking-wider px-3 py-1 rounded-lg shadow-sm border border-[#2a3942]">
            HARI INI
          </span>
        </div>

        {/* Message Stream */}
        {messages.map((msg) => {
          const isMe = msg.sender === 'me';
          const isHovered = hoveredMsgId === msg.id;
          const reactions = reactionsMap[msg.id] || [];

          return (
            <div 
              key={msg.id}
              onMouseEnter={() => setHoveredMsgId(msg.id)}
              onMouseLeave={() => setHoveredMsgId(null)}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'} group relative`}
            >
              
              {/* WhatsApp Message Bubble */}
              <div 
                className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-3.5 py-2.5 text-xs shadow-md relative transition-all ${
                  isMe 
                    ? 'bg-[#005c4b] text-[#e9edef] rounded-tr-none border border-[#005c4b]/50' 
                    : 'bg-[#202c33] text-[#e9edef] rounded-tl-none border border-[#2a3942]'
                }`}
              >
                
                {/* Reply Quote Block */}
                {msg.replyTo && (
                  <div className="mb-2 p-2 rounded-lg bg-black/20 border-l-4 border-[#00a884] text-[11px]">
                    <span className="font-bold text-[#00a884] block">{msg.replyTo.senderName}</span>
                    <span className="text-[#8696a0] line-clamp-1">{msg.replyTo.text}</span>
                  </div>
                )}

                {/* Message Body */}
                <p className="leading-relaxed whitespace-pre-wrap select-text">{msg.text}</p>

                {/* Attachment Card */}
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="mt-2.5 space-y-2">
                    {msg.attachments.map((att) => (
                      <div 
                        key={att.id}
                        className="flex items-center gap-3 p-2 rounded-xl bg-black/20 border border-white/10"
                      >
                        <div className="p-2 bg-[#00a884]/20 text-[#00a884] rounded-lg">
                          <FileText size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-[11px] truncate text-white">{att.name}</p>
                          <span className="text-[10px] text-[#8696a0]">{att.size || 'Dokumen'}</span>
                        </div>
                        <button 
                          type="button"
                          onClick={() => {
                            onShowToast(`Mengunduh ${att.name}...`);
                            downloadFileBlob(att.name, att.type);
                          }}
                          className="p-1.5 hover:bg-white/10 rounded-lg text-[#8696a0] hover:text-white cursor-pointer"
                        >
                          <Download size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Message Meta: Time & Cyan Double Checkmark */}
                <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-[#8696a0]">
                  <span>{msg.timestamp}</span>
                  {isMe && (
                    <span className="text-[#53bdeb]">
                      {msg.status === 'read' ? <CheckCheck size={14} /> : <Check size={14} />}
                    </span>
                  )}
                </div>

                {/* Reaction Badges below message */}
                {reactions.length > 0 && (
                  <div className="absolute -bottom-2.5 left-2 bg-[#202c33] border border-[#2a3942] rounded-full px-2 py-0.5 shadow-md flex items-center gap-1 text-[11px]">
                    {reactions.map((r, idx) => (
                      <span key={idx}>{r}</span>
                    ))}
                    <span className="text-[9px] text-[#8696a0] font-bold">{reactions.length}</span>
                  </div>
                )}

                {/* Floating WhatsApp Quick Emoji Reaction Bar on Hover */}
                {isHovered && (
                  <div className={`absolute -top-7 ${isMe ? 'right-0' : 'left-0'} bg-[#202c33] border border-[#2a3942] rounded-full px-2 py-0.5 shadow-2xl flex items-center gap-1 z-30 animate-in fade-in`}>
                    {['👍', '❤️', '😂', '😮', '😢', '🙏'].map((emo) => (
                      <button
                        key={emo}
                        type="button"
                        onClick={() => handleAddReaction(msg.id, emo)}
                        className="p-1 hover:scale-130 transition-transform cursor-pointer text-sm"
                        title={`Beri reaksi ${emo}`}
                      >
                        {emo}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setReplyingTo(msg)}
                      className="p-1 hover:text-white text-[#8696a0] cursor-pointer"
                      title="Balas pesan"
                    >
                      <Reply size={12} />
                    </button>
                  </div>
                )}

              </div>
            </div>
          );
        })}

      </div>

      {/* Reply Quote Banner */}
      {replyingTo && (
        <div className="px-4 py-2 bg-[#202c33] border-t border-[#2a3942] flex items-center justify-between text-xs shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <CornerDownRight size={14} className="text-[#00a884] shrink-0" />
            <div className="min-w-0">
              <span className="text-[#00a884] font-bold block truncate">
                Membalas ke {replyingTo.sender === 'me' ? 'Anda' : conversation.contactName}
              </span>
              <span className="text-[#8696a0] text-[11px] truncate block">
                {replyingTo.text}
              </span>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => setReplyingTo(null)}
            className="text-[#8696a0] hover:text-white p-1"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 3. WHATSAPP COMPOSER BAR (#202c33) & EMOJI DRAWER */}
      {/* ---------------------------------------------------- */}
      <div className="p-3 bg-[#202c33] border-t border-[#2a3942] relative z-30 shrink-0">
        
        {/* Rich WhatsApp Emoji, Sticker & Reaction Drawer */}
        <PlatformEmojiDrawer
          platform="whatsapp"
          isOpen={showEmojiDrawer}
          onClose={() => setShowEmojiDrawer(false)}
          onSelectEmoji={handleSelectEmoji}
          onSelectSticker={handleSelectSticker}
        />

        {/* Attachments Dropdown Menu */}
        {showAttachMenu && (
          <div className="absolute bottom-16 left-12 bg-[#233138] border border-[#2a3942] rounded-2xl p-2 shadow-2xl z-50 w-52 space-y-1 animate-in fade-in">
            <button
              type="button"
              onClick={() => {
                onShowToast('Simulasi Dokumen PDF/Excel dilampirkan');
                setShowAttachMenu(false);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#d1d7db] hover:bg-[#182229] flex items-center gap-2.5 cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-indigo-600/30 text-indigo-400 flex items-center justify-center">
                <FileText size={15} />
              </div>
              <span>Dokumen</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onShowToast('Simulasi Foto & Video dilampirkan');
                setShowAttachMenu(false);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#d1d7db] hover:bg-[#182229] flex items-center gap-2.5 cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-blue-600/30 text-blue-400 flex items-center justify-center">
                <ImageIcon size={15} />
              </div>
              <span>Foto & Video</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onShowToast('Simulasi Kamera aktif');
                setShowAttachMenu(false);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#d1d7db] hover:bg-[#182229] flex items-center gap-2.5 cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-rose-600/30 text-rose-400 flex items-center justify-center">
                <Camera size={15} />
              </div>
              <span>Kamera</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onShowToast('Simulasi Kontak dilampirkan');
                setShowAttachMenu(false);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#d1d7db] hover:bg-[#182229] flex items-center gap-2.5 cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-cyan-600/30 text-cyan-400 flex items-center justify-center">
                <Contact size={15} />
              </div>
              <span>Kontak</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSend} className="flex items-center gap-2">
          
          {/* Emoji Toggle Button */}
          <button
            type="button"
            onClick={() => setShowEmojiDrawer(!showEmojiDrawer)}
            className={`p-2 rounded-full hover:bg-[#374248] transition-colors cursor-pointer ${
              showEmojiDrawer ? 'text-[#00a884] bg-[#374248]' : 'text-[#8696a0] hover:text-[#d1d7db]'
            }`}
            title="Emoji & Stiker WhatsApp"
          >
            <Smile size={20} />
          </button>

          {/* Paperclip Attach Button */}
          <button
            type="button"
            onClick={() => setShowAttachMenu(!showAttachMenu)}
            className={`p-2 rounded-full hover:bg-[#374248] transition-colors cursor-pointer ${
              showAttachMenu ? 'text-[#00a884] bg-[#374248]' : 'text-[#8696a0] hover:text-[#d1d7db]'
            }`}
            title="Lampirkan File"
          >
            <Paperclip size={20} />
          </button>

          {/* WhatsApp Text Input Pill (#2a3942) */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ketik pesan"
            className="flex-1 bg-[#2a3942] border-none rounded-xl py-2.5 px-4 text-xs text-[#e9edef] placeholder-[#8696a0] focus:outline-none focus:ring-1 focus:ring-[#00a884]"
            id="whatsapp-composer-input"
          />

          {/* Voice Memo or Send Button */}
          {inputText.trim() ? (
            <button
              type="submit"
              className="p-2.5 rounded-full bg-[#00a884] hover:bg-[#029070] text-[#111b21] shadow-lg transition-all cursor-pointer shrink-0"
              title="Kirim Pesan"
              id="btn-wa-send"
            >
              <Send size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onShowToast('Voice Note WhatsApp simulator aktif')}
              className="p-2 rounded-full hover:bg-[#374248] text-[#8696a0] hover:text-[#d1d7db] transition-colors cursor-pointer shrink-0"
              title="Pesan Suara"
            >
              <Mic size={20} />
            </button>
          )}

        </form>

      </div>

    </div>
  );
};
