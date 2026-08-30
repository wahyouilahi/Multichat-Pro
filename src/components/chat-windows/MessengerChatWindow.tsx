import React, { useState } from 'react';
import { 
  Phone, Video, Info, PlusCircle, Image as ImageIcon, Smile, Send, 
  ThumbsUp, Check, Sparkles, Star, Download, FileText, X, Reply,
  CornerDownRight, User, Heart, MessageCircle, MoreHorizontal
} from 'lucide-react';
import { Conversation, ChatMessage, AppUser, PlatformId } from '../../types';
import { PlatformEmojiDrawer } from './PlatformEmojiDrawer';
import { downloadFileBlob } from '../../utils/downloadHelper';

interface MessengerChatWindowProps {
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

export const MessengerChatWindow: React.FC<MessengerChatWindowProps> = ({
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
  const [showPlusMenu, setShowPlusMenu] = useState(false);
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
    setShowPlusMenu(false);
  };

  const handleSendQuickThumbsUp = () => {
    onSendMessage(conversation.id, '👍', conversation.platform);
    onShowToast('Terkirim reaksi 👍 (Messenger Thumbs Up)');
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
    onShowToast(`Reaksi Messenger ${emoji} ditambahkan`);
  };

  const handleSelectSticker = (stk: { url: string; emoji: string; label: string }) => {
    onSendMessage(conversation.id, `[Messenger Sticker: ${stk.label}] ${stk.emoji}`, conversation.platform);
    setShowEmojiDrawer(false);
    onShowToast(`Messenger Sticker "${stk.label}" terkirim`);
  };

  const handleAiDraft = () => {
    if (!onDraftWithAI) return;
    const lastMsg = [...messages].reverse().find(m => m.sender === 'them')?.text || conversation.lastMessage;
    onDraftWithAI(lastMsg, (drafted) => {
      setInputText(drafted);
      onShowToast('Draft balasan Messenger siap dikirim!');
    });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#18191a] text-[#e4e6eb] relative select-none overflow-hidden font-sans">
      
      {/* ---------------------------------------------------- */}
      {/* 1. MESSENGER AUTHENTIC TOP HEADER (#242526) */}
      {/* ---------------------------------------------------- */}
      <div className="h-16 px-4 bg-[#242526] border-b border-[#393a3b] flex items-center justify-between z-20 shrink-0">
        
        {/* Contact Info & Active Badge */}
        <div 
          onClick={onToggleDossier}
          className="flex items-center gap-3 cursor-pointer min-w-0"
        >
          <div className="relative shrink-0">
            <img 
              src={conversation.contactAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'} 
              alt={conversation.contactName}
              className="w-10 h-10 rounded-full object-cover border border-[#3a3b3c]"
            />
            {conversation.onlineStatus === 'online' && (
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-[#31a24c] border-2 border-[#242526]" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-[#e4e6eb] truncate">
                {conversation.contactName}
              </h3>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#0084ff]/20 text-[#0084ff] border border-[#0084ff]/30 shrink-0">
                Messenger
              </span>
            </div>
            <p className="text-[11px] text-[#b0b3b8] truncate">
              {conversation.onlineStatus === 'online' ? 'Active now' : 'Aktif 10 menit lalu'}
            </p>
          </div>
        </div>

        {/* Messenger Header Action Icons */}
        <div className="flex items-center gap-1 sm:gap-2 text-[#0084ff]">
          
          {/* AI Quick Reply Assistant */}
          {onDraftWithAI && (
            <button
              type="button"
              onClick={handleAiDraft}
              disabled={isAiDrafting}
              className="px-2.5 py-1.5 rounded-lg bg-[#0084ff]/15 hover:bg-[#0084ff]/25 border border-[#0084ff]/30 text-[#0084ff] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer mr-1"
              title="Draft balasan dengan AI"
            >
              <Sparkles size={13} className={isAiDrafting ? 'animate-spin' : ''} />
              <span className="hidden md:inline">AI Draft</span>
            </button>
          )}

          <button 
            type="button"
            onClick={() => onShowToast('Memulai Audio Call Messenger...')}
            className="p-2 rounded-full hover:bg-[#3a3b3c] text-[#0084ff] transition-colors cursor-pointer" 
            title="Mulai Panggilan Suara"
          >
            <Phone size={19} />
          </button>

          <button 
            type="button"
            onClick={() => onShowToast('Memulai Video Chat Messenger...')}
            className="p-2 rounded-full hover:bg-[#3a3b3c] text-[#0084ff] transition-colors cursor-pointer" 
            title="Mulai Video Chat"
          >
            <Video size={19} />
          </button>

          <button 
            type="button"
            onClick={onToggleDossier}
            className={`p-2 rounded-full hover:bg-[#3a3b3c] transition-colors cursor-pointer ${
              showDossier ? 'bg-[#3a3b3c] text-[#0084ff]' : 'text-[#0084ff]'
            }`} 
            title="Informasi Percakapan"
          >
            <Info size={19} />
          </button>

        </div>

      </div>

      {/* ---------------------------------------------------- */}
      {/* 2. MESSENGER CHAT STREAM WITH GRADIENT BUBBLES */}
      {/* ---------------------------------------------------- */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3 relative z-10 scrollbar-thin scrollbar-thumb-[#3a3b3c]">
        
        {/* Contact Intro Banner */}
        <div className="flex flex-col items-center justify-center py-6 text-center space-y-2 border-b border-[#2e2f30] mb-4">
          <div className="relative">
            <img 
              src={conversation.contactAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120'} 
              alt={conversation.contactName}
              className="w-16 h-16 rounded-full object-cover border-2 border-[#0084ff] shadow-xl"
            />
            {conversation.onlineStatus === 'online' && (
              <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-[#31a24c] border-2 border-[#18191a]" />
            )}
          </div>
          <div>
            <h4 className="text-base font-bold text-white">{conversation.contactName}</h4>
            <p className="text-xs text-[#b0b3b8]">Messenger Official Hub • Berau Coal Industrial Network</p>
          </div>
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
              className={`flex ${isMe ? 'justify-end' : 'justify-start'} group relative items-end gap-2`}
            >
              
              {/* Contact Mini Avatar for Incoming message */}
              {!isMe && (
                <img 
                  src={conversation.contactAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60'} 
                  alt={conversation.contactName}
                  className="w-7 h-7 rounded-full object-cover shrink-0 mb-1"
                />
              )}

              {/* Messenger Message Bubble */}
              <div 
                className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-xs shadow-md relative transition-all ${
                  isMe 
                    ? 'bg-gradient-to-r from-[#0084ff] to-[#0099ff] text-white rounded-br-md font-normal' 
                    : 'bg-[#3a3b3c] text-[#e4e6eb] rounded-bl-md'
                }`}
              >
                
                {/* Reply Quote Block */}
                {msg.replyTo && (
                  <div className="mb-2 p-2 rounded-lg bg-black/25 border-l-3 border-white/70 text-[11px]">
                    <span className="font-bold opacity-90 block">{msg.replyTo.senderName}</span>
                    <span className="opacity-75 line-clamp-1">{msg.replyTo.text}</span>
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
                        <div className="p-2 bg-white/10 text-white rounded-lg">
                          <FileText size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-[11px] truncate text-white">{att.name}</p>
                          <span className="text-[10px] text-white/70">{att.size || 'Lampiran'}</span>
                        </div>
                        <button 
                          type="button"
                          onClick={() => {
                            onShowToast(`Mengunduh ${att.name}...`);
                            downloadFileBlob(att.name, att.type);
                          }}
                          className="p-1.5 hover:bg-white/20 rounded-lg text-white cursor-pointer"
                        >
                          <Download size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Message Timestamp */}
                <div className={`text-[9px] mt-1 flex items-center justify-end ${
                  isMe ? 'text-white/70' : 'text-[#b0b3b8]'
                }`}>
                  <span>{msg.timestamp}</span>
                </div>

                {/* Reaction Badges below message */}
                {reactions.length > 0 && (
                  <div className="absolute -bottom-2.5 right-2 bg-[#242526] border border-[#3e4042] rounded-full px-2 py-0.5 shadow-md flex items-center gap-1 text-[11px]">
                    {reactions.map((r, idx) => (
                      <span key={idx}>{r}</span>
                    ))}
                    <span className="text-[9px] text-[#b0b3b8] font-bold">{reactions.length}</span>
                  </div>
                )}

                {/* Floating Messenger Quick Reactions Bar on Hover (❤️ 😆 😮 😢 😠 👍) */}
                {isHovered && (
                  <div className={`absolute -top-8 ${isMe ? 'right-0' : 'left-0'} bg-[#242526] border border-[#3a3b3c] rounded-full px-2.5 py-1 shadow-2xl flex items-center gap-1.5 z-30 animate-in fade-in`}>
                    {['❤️', '😆', '😮', '😢', '😠', '👍'].map((emo) => (
                      <button
                        key={emo}
                        type="button"
                        onClick={() => handleAddReaction(msg.id, emo)}
                        className="p-0.5 hover:scale-135 transition-transform cursor-pointer text-sm"
                        title={`Reaksi ${emo}`}
                      >
                        {emo}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setReplyingTo(msg)}
                      className="p-1 hover:text-white text-[#b0b3b8] cursor-pointer"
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
        <div className="px-4 py-2 bg-[#242526] border-t border-[#393a3b] flex items-center justify-between text-xs shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <CornerDownRight size={14} className="text-[#0084ff] shrink-0" />
            <div className="min-w-0">
              <span className="text-[#0084ff] font-bold block truncate">
                Replying to {replyingTo.sender === 'me' ? 'You' : conversation.contactName}
              </span>
              <span className="text-[#b0b3b8] text-[11px] truncate block">
                {replyingTo.text}
              </span>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => setReplyingTo(null)}
            className="text-[#b0b3b8] hover:text-white p-1"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 3. MESSENGER COMPOSER BAR (#242526) & EMOJI DRAWER */}
      {/* ---------------------------------------------------- */}
      <div className="p-3 bg-[#242526] border-t border-[#393a3b] relative z-30 shrink-0">
        
        {/* Rich Messenger Emoji & Reaction Drawer */}
        <PlatformEmojiDrawer
          platform="messenger"
          isOpen={showEmojiDrawer}
          onClose={() => setShowEmojiDrawer(false)}
          onSelectEmoji={handleSelectEmoji}
          onSelectSticker={handleSelectSticker}
        />

        {/* Plus Actions Menu */}
        {showPlusMenu && (
          <div className="absolute bottom-16 left-3 bg-[#242526] border border-[#3a3b3c] rounded-2xl p-2 shadow-2xl z-50 w-52 space-y-1 animate-in fade-in">
            <button
              type="button"
              onClick={() => {
                onShowToast('Simulasi Dokumen dilampirkan');
                setShowPlusMenu(false);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#e4e6eb] hover:bg-[#3a3b3c] flex items-center gap-2.5 cursor-pointer"
            >
              <FileText size={15} className="text-[#0084ff]" />
              <span>Kirim Dokumen</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onShowToast('Simulasi Lokasi dibagikan');
                setShowPlusMenu(false);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#e4e6eb] hover:bg-[#3a3b3c] flex items-center gap-2.5 cursor-pointer"
            >
              <ImageIcon size={15} className="text-[#31a24c]" />
              <span>Foto & Galeri</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSend} className="flex items-center gap-2">
          
          {/* Plus Menu Button */}
          <button
            type="button"
            onClick={() => setShowPlusMenu(!showPlusMenu)}
            className={`p-2 rounded-full hover:bg-[#3a3b3c] text-[#0084ff] transition-colors cursor-pointer ${
              showPlusMenu ? 'bg-[#3a3b3c]' : ''
            }`}
            title="Aksi Lainnya"
          >
            <PlusCircle size={20} />
          </button>

          {/* Photos Button */}
          <button
            type="button"
            onClick={() => onShowToast('Pilih foto galeri')}
            className="p-2 rounded-full hover:bg-[#3a3b3c] text-[#0084ff] transition-colors cursor-pointer hidden sm:block"
            title="Kirim Foto"
          >
            <ImageIcon size={20} />
          </button>

          {/* Messenger Text Input Pill (#3a3b3c) */}
          <div className="flex-1 flex items-center bg-[#3a3b3c] rounded-full px-4 py-2 border border-transparent focus-within:border-[#0084ff]">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Aa / Ketik pesan..."
              className="flex-1 bg-transparent border-none text-xs text-[#e4e6eb] placeholder-[#b0b3b8] focus:outline-none"
              id="messenger-composer-input"
            />
            {/* Emoji Smile button inside input pill */}
            <button
              type="button"
              onClick={() => setShowEmojiDrawer(!showEmojiDrawer)}
              className="text-[#0084ff] hover:scale-115 transition-transform cursor-pointer p-0.5"
              title="Emoji Messenger"
            >
              <Smile size={18} />
            </button>
          </div>

          {/* Send Arrow or Iconic Blue Thumbs Up 👍 Button */}
          {inputText.trim() ? (
            <button
              type="submit"
              className="p-2 rounded-full bg-[#0084ff] hover:bg-[#0073e6] text-white shadow-md transition-all cursor-pointer shrink-0"
              title="Kirim Pesan"
              id="btn-ms-send"
            >
              <Send size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSendQuickThumbsUp}
              className="p-2 rounded-full hover:bg-[#3a3b3c] text-[#0084ff] hover:scale-120 transition-transform cursor-pointer shrink-0"
              title="Kirim Jempol Cepat 👍"
              id="btn-ms-thumbs-up"
            >
              <ThumbsUp size={20} fill="#0084ff" />
            </button>
          )}

        </form>

      </div>

    </div>
  );
};
