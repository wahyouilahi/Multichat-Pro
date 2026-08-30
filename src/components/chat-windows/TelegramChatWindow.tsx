import React, { useState } from 'react';
import { 
  Phone, Search, MoreVertical, Paperclip, Smile, Send, 
  Mic, Check, CheckCheck, Sparkles, Star, Download,
  FileText, Image as ImageIcon, CornerDownRight, X, Reply,
  User, Volume2, ShieldCheck, ThumbsUp, Heart, Flame
} from 'lucide-react';
import { Conversation, ChatMessage, AppUser, PlatformId } from '../../types';
import { PlatformEmojiDrawer } from './PlatformEmojiDrawer';
import { downloadFileBlob } from '../../utils/downloadHelper';

interface TelegramChatWindowProps {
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

export const TelegramChatWindow: React.FC<TelegramChatWindowProps> = ({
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
    onShowToast(`Reaksi Telegram ${emoji} dikirim`);
  };

  const handleSelectSticker = (stk: { url: string; emoji: string; label: string }) => {
    onSendMessage(conversation.id, `[Telegram Sticker: ${stk.label}] ${stk.emoji}`, conversation.platform);
    setShowEmojiDrawer(false);
    onShowToast(`Telegram Sticker "${stk.label}" dikirim`);
  };

  const handleAiDraft = () => {
    if (!onDraftWithAI) return;
    const lastMsg = [...messages].reverse().find(m => m.sender === 'them')?.text || conversation.lastMessage;
    onDraftWithAI(lastMsg, (drafted) => {
      setInputText(drafted);
      onShowToast('Draft pesan Telegram otomatis disiapkan AI!');
    });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0e1621] text-slate-100 relative select-none overflow-hidden font-sans">
      
      {/* ---------------------------------------------------- */}
      {/* 1. TELEGRAM WEB AUTHENTIC TOP HEADER (#17212b) */}
      {/* ---------------------------------------------------- */}
      <div className="h-16 px-4 bg-[#17212b] border-b border-[#242f3d] flex items-center justify-between z-20 shrink-0">
        
        {/* Contact Info & Avatar */}
        <div 
          onClick={onToggleDossier}
          className="flex items-center gap-3 cursor-pointer min-w-0"
        >
          <div className="relative shrink-0">
            <img 
              src={conversation.contactAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'} 
              alt={conversation.contactName}
              className="w-10 h-10 rounded-full object-cover border border-[#242f3d]"
            />
            {conversation.onlineStatus === 'online' && (
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#64b5f6] border-2 border-[#17212b]" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-[#f5f5f5] truncate">
                {conversation.contactName}
              </h3>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#64b5f6]/20 text-[#64b5f6] border border-[#64b5f6]/30 shrink-0">
                Telegram
              </span>
            </div>
            <p className="text-[11px] text-[#708499] truncate">
              {conversation.onlineStatus === 'online' ? 'online' : 'last seen recently'}
            </p>
          </div>
        </div>

        {/* Telegram Header Actions */}
        <div className="flex items-center gap-1 sm:gap-2 text-[#708499]">
          
          {/* AI Quick Reply Assistant */}
          {onDraftWithAI && (
            <button
              type="button"
              onClick={handleAiDraft}
              disabled={isAiDrafting}
              className="px-2.5 py-1.5 rounded-lg bg-[#64b5f6]/20 hover:bg-[#64b5f6]/30 border border-[#64b5f6]/40 text-[#64b5f6] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer mr-1"
              title="Draft balasan dengan AI"
            >
              <Sparkles size={13} className={isAiDrafting ? 'animate-spin' : ''} />
              <span className="hidden md:inline">AI Draft</span>
            </button>
          )}

          <button 
            type="button"
            onClick={() => onShowToast('Panggilan suara Telegram dimulai...')}
            className="p-2 rounded-full hover:bg-[#242f3d] hover:text-[#f5f5f5] transition-colors cursor-pointer" 
            title="Panggilan Suara"
          >
            <Phone size={18} />
          </button>

          <button 
            type="button"
            onClick={() => onShowToast('Pencarian riwayat Telegram aktif')}
            className="p-2 rounded-full hover:bg-[#242f3d] hover:text-[#f5f5f5] transition-colors cursor-pointer" 
            title="Cari Pesan"
          >
            <Search size={18} />
          </button>

          {/* Telegram 3-dots Menu */}
          <div className="relative">
            <button 
              type="button"
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className="p-2 rounded-full hover:bg-[#242f3d] hover:text-[#f5f5f5] transition-colors cursor-pointer" 
              title="Menu Opsi"
            >
              <MoreVertical size={18} />
            </button>

            {showMoreMenu && (
              <div className="absolute right-0 top-11 w-52 bg-[#17212b] border border-[#242f3d] rounded-xl shadow-2xl py-2 z-50 text-xs text-[#f5f5f5] animate-in fade-in">
                <button
                  type="button"
                  onClick={() => {
                    if (onToggleDossier) onToggleDossier();
                    setShowMoreMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-[#242f3d] flex items-center gap-2.5"
                >
                  <User size={14} />
                  <span>Lihat Profil Kontak</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleStar(conversation.id);
                    setShowMoreMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-[#242f3d] flex items-center gap-2.5"
                >
                  <Star size={14} className={conversation.isStarred ? 'text-amber-400' : ''} />
                  <span>{conversation.isStarred ? 'Hapus dari Tersimpan' : 'Simpan Pesan'}</span>
                </button>
                <div className="h-px bg-[#242f3d] my-1" />
                <button
                  type="button"
                  onClick={() => {
                    if (onDeleteChat) onDeleteChat();
                    setShowMoreMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-[#242f3d] text-rose-400 flex items-center gap-2.5"
                >
                  <X size={14} />
                  <span>Hapus Obrolan</span>
                </button>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* ---------------------------------------------------- */}
      {/* 2. TELEGRAM CHAT STREAM WITH NAVY THEME & DOODLES */}
      {/* ---------------------------------------------------- */}
      <div 
        className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3 relative z-10 scrollbar-thin scrollbar-thumb-[#242f3d]"
        style={{
          backgroundColor: '#0e1621',
          backgroundImage: `radial-gradient(#17212b 1.5px, transparent 1.5px)`,
          backgroundSize: '28px 28px'
        }}
      >
        
        {/* Telegram Date Pill */}
        <div className="flex justify-center my-2">
          <span className="bg-[#17212b]/80 backdrop-blur-md text-[#708499] text-[11px] font-medium px-3.5 py-1 rounded-full shadow-sm border border-[#242f3d]">
            August 30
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
              
              {/* Telegram Message Bubble */}
              <div 
                className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-3.5 py-2.5 text-xs shadow-md relative transition-all ${
                  isMe 
                    ? 'bg-[#2b5278] text-[#f5f5f5] rounded-br-sm border border-[#3b6691]' 
                    : 'bg-[#182533] text-[#f5f5f5] rounded-bl-sm border border-[#242f3d]'
                }`}
              >
                
                {/* Reply Quote Block */}
                {msg.replyTo && (
                  <div className="mb-2 p-2 rounded-lg bg-black/20 border-l-3 border-[#64b5f6] text-[11px]">
                    <span className="font-bold text-[#64b5f6] block">{msg.replyTo.senderName}</span>
                    <span className="text-[#708499] line-clamp-1">{msg.replyTo.text}</span>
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
                        <div className="p-2 bg-[#64b5f6]/20 text-[#64b5f6] rounded-lg">
                          <FileText size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-[11px] truncate text-white">{att.name}</p>
                          <span className="text-[10px] text-[#708499]">{att.size || 'File'}</span>
                        </div>
                        <button 
                          type="button"
                          onClick={() => {
                            onShowToast(`Mengunduh ${att.name}...`);
                            downloadFileBlob(att.name, att.type);
                          }}
                          className="p-1.5 hover:bg-white/10 rounded-lg text-[#708499] hover:text-white cursor-pointer"
                        >
                          <Download size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Message Meta: Time & Telegram Checkmarks */}
                <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-[#708499]">
                  <span>{msg.timestamp}</span>
                  {isMe && (
                    <span className="text-[#64b5f6]">
                      {msg.status === 'read' ? <CheckCheck size={13} /> : <Check size={13} />}
                    </span>
                  )}
                </div>

                {/* Telegram Reaction Badges below message */}
                {reactions.length > 0 && (
                  <div className="absolute -bottom-2.5 left-2 bg-[#17212b] border border-[#242f3d] rounded-full px-2 py-0.5 shadow-md flex items-center gap-1 text-[11px]">
                    {reactions.map((r, idx) => (
                      <span key={idx}>{r}</span>
                    ))}
                    <span className="text-[9px] text-[#64b5f6] font-bold">{reactions.length}</span>
                  </div>
                )}

                {/* Floating Telegram Quick Emoji Reactions on Hover */}
                {isHovered && (
                  <div className={`absolute -top-7 ${isMe ? 'right-0' : 'left-0'} bg-[#17212b] border border-[#242f3d] rounded-full px-2 py-0.5 shadow-2xl flex items-center gap-1 z-30 animate-in fade-in`}>
                    {['👍', '❤️', '🔥', '🎉', '🤩', '👏'].map((emo) => (
                      <button
                        key={emo}
                        type="button"
                        onClick={() => handleAddReaction(msg.id, emo)}
                        className="p-1 hover:scale-130 transition-transform cursor-pointer text-sm"
                        title={`Reaksi ${emo}`}
                      >
                        {emo}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setReplyingTo(msg)}
                      className="p-1 hover:text-white text-[#708499] cursor-pointer"
                      title="Balas"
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
        <div className="px-4 py-2 bg-[#17212b] border-t border-[#242f3d] flex items-center justify-between text-xs shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <CornerDownRight size={14} className="text-[#64b5f6] shrink-0" />
            <div className="min-w-0">
              <span className="text-[#64b5f6] font-bold block truncate">
                Balas ke {replyingTo.sender === 'me' ? 'Anda' : conversation.contactName}
              </span>
              <span className="text-[#708499] text-[11px] truncate block">
                {replyingTo.text}
              </span>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => setReplyingTo(null)}
            className="text-[#708499] hover:text-white p-1"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 3. TELEGRAM COMPOSER BAR (#17212b) & EMOJI DRAWER */}
      {/* ---------------------------------------------------- */}
      <div className="p-3 bg-[#17212b] border-t border-[#242f3d] relative z-30 shrink-0">
        
        {/* Rich Telegram Emoji & Sticker Drawer */}
        <PlatformEmojiDrawer
          platform="telegram"
          isOpen={showEmojiDrawer}
          onClose={() => setShowEmojiDrawer(false)}
          onSelectEmoji={handleSelectEmoji}
          onSelectSticker={handleSelectSticker}
        />

        {/* Attachments Dropdown Menu */}
        {showAttachMenu && (
          <div className="absolute bottom-16 left-3 bg-[#17212b] border border-[#242f3d] rounded-2xl p-2 shadow-2xl z-50 w-52 space-y-1 animate-in fade-in">
            <button
              type="button"
              onClick={() => {
                onShowToast('Dokumen/File Telegram siap dikirim');
                setShowAttachMenu(false);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#f5f5f5] hover:bg-[#242f3d] flex items-center gap-2.5 cursor-pointer"
            >
              <FileText size={15} className="text-[#64b5f6]" />
              <span>Dokumen / File</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onShowToast('Foto & Galeri Telegram siap dikirim');
                setShowAttachMenu(false);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#f5f5f5] hover:bg-[#242f3d] flex items-center gap-2.5 cursor-pointer"
            >
              <ImageIcon size={15} className="text-[#00c853]" />
              <span>Foto atau Video</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSend} className="flex items-center gap-2">
          
          {/* Paperclip Attach Button */}
          <button
            type="button"
            onClick={() => setShowAttachMenu(!showAttachMenu)}
            className={`p-2 rounded-full hover:bg-[#242f3d] transition-colors cursor-pointer ${
              showAttachMenu ? 'text-[#64b5f6] bg-[#242f3d]' : 'text-[#708499] hover:text-[#f5f5f5]'
            }`}
            title="Lampirkan File"
          >
            <Paperclip size={20} />
          </button>

          {/* Telegram Input Field */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Write a message... / Ketik pesan..."
            className="flex-1 bg-transparent border-none py-2 px-2 text-xs text-[#f5f5f5] placeholder-[#708499] focus:outline-none"
            id="telegram-composer-input"
          />

          {/* Emoji & Sticker Toggle */}
          <button
            type="button"
            onClick={() => setShowEmojiDrawer(!showEmojiDrawer)}
            className={`p-2 rounded-full hover:bg-[#242f3d] transition-colors cursor-pointer ${
              showEmojiDrawer ? 'text-[#64b5f6] bg-[#242f3d]' : 'text-[#708499] hover:text-[#f5f5f5]'
            }`}
            title="Emoji & Stiker Telegram"
          >
            <Smile size={20} />
          </button>

          {/* Send Plane or Voice Mic */}
          {inputText.trim() ? (
            <button
              type="submit"
              className="p-2.5 rounded-full bg-[#2b5278] hover:bg-[#34608c] text-white shadow-md transition-all cursor-pointer shrink-0"
              title="Kirim Pesan"
              id="btn-tg-send"
            >
              <Send size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onShowToast('Voice Message Telegram simulator aktif')}
              className="p-2 rounded-full hover:bg-[#242f3d] text-[#708499] hover:text-[#f5f5f5] transition-colors cursor-pointer shrink-0"
              title="Kirim Pesan Suara"
            >
              <Mic size={20} />
            </button>
          )}

        </form>

      </div>

    </div>
  );
};
