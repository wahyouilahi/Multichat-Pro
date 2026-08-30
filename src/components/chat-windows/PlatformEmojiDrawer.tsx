import React, { useState } from 'react';
import { Search, X, Sparkles, Smile, Image as ImageIcon, Star, Flame } from 'lucide-react';
import { EMOJI_CATEGORIES, QUICK_REACTIONS, MOCK_STICKERS } from '../../data/emojiData';

interface PlatformEmojiDrawerProps {
  platform: 'whatsapp' | 'telegram' | 'messenger';
  isOpen: boolean;
  onClose: () => void;
  onSelectEmoji: (emoji: string) => void;
  onSelectSticker?: (sticker: { url: string; emoji: string; label: string }) => void;
}

export const PlatformEmojiDrawer: React.FC<PlatformEmojiDrawerProps> = ({
  platform,
  isOpen,
  onClose,
  onSelectEmoji,
  onSelectSticker
}) => {
  const [activeTab, setActiveTab] = useState<'emoji' | 'stickers' | 'reactions'>('emoji');
  const [activeCategory, setActiveCategory] = useState<string>('smileys');
  const [searchQuery, setSearchQuery] = useState<string>('');

  if (!isOpen) return null;

  const getThemeStyles = () => {
    switch (platform) {
      case 'whatsapp':
        return {
          container: 'bg-[#202c33] border-[#2a3942] text-slate-200',
          header: 'bg-[#111b21] border-[#2a3942]',
          searchBg: 'bg-[#111b21] border-[#2a3942] text-slate-100 placeholder-[#8696a0]',
          activeTab: 'text-[#00a884] border-b-2 border-[#00a884] font-bold',
          inactiveTab: 'text-[#8696a0] hover:text-slate-200',
          catActive: 'bg-[#00a884]/20 text-[#00a884] border border-[#00a884]/30',
          catInactive: 'text-[#8696a0] hover:bg-[#111b21]',
          itemHover: 'hover:bg-[#111b21] hover:scale-125'
        };
      case 'telegram':
        return {
          container: 'bg-[#17212b] border-[#242f3d] text-slate-200',
          header: 'bg-[#0e1621] border-[#242f3d]',
          searchBg: 'bg-[#242f3d] border-transparent text-slate-100 placeholder-slate-400',
          activeTab: 'text-[#64b5f6] border-b-2 border-[#64b5f6] font-bold',
          inactiveTab: 'text-slate-400 hover:text-slate-200',
          catActive: 'bg-[#2b5278] text-[#64b5f6] border border-[#64b5f6]/30',
          catInactive: 'text-slate-400 hover:bg-[#242f3d]',
          itemHover: 'hover:bg-[#242f3d] hover:scale-125'
        };
      case 'messenger':
      default:
        return {
          container: 'bg-[#242526] border-[#3a3b3c] text-slate-200',
          header: 'bg-[#18191a] border-[#3a3b3c]',
          searchBg: 'bg-[#3a3b3c] border-transparent text-slate-100 placeholder-[#b0b3b8]',
          activeTab: 'text-[#0084ff] border-b-2 border-[#0084ff] font-bold',
          inactiveTab: 'text-[#b0b3b8] hover:text-white',
          catActive: 'bg-[#0084ff]/20 text-[#0084ff] border border-[#0084ff]/30',
          catInactive: 'text-[#b0b3b8] hover:bg-[#3a3b3c]',
          itemHover: 'hover:bg-[#3a3b3c] hover:scale-125'
        };
    }
  };

  const styles = getThemeStyles();
  const reactions = QUICK_REACTIONS[platform] || QUICK_REACTIONS.whatsapp;
  const stickers = MOCK_STICKERS[platform] || MOCK_STICKERS.whatsapp;

  // Filter emojis based on category and search query
  const displayedCategories = EMOJI_CATEGORIES.map(cat => {
    if (!searchQuery) {
      return cat;
    }
    const filtered = cat.emojis.filter(e => e.includes(searchQuery));
    return { ...cat, emojis: filtered };
  }).filter(cat => cat.emojis.length > 0);

  return (
    <div className={`absolute bottom-16 left-2 right-2 sm:left-4 sm:right-auto sm:w-[380px] rounded-2xl border shadow-2xl z-50 flex flex-col overflow-hidden backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150 max-h-[380px] ${styles.container}`}>
      
      {/* Drawer Top Header */}
      <div className={`px-3 py-2 border-b flex items-center justify-between gap-2 ${styles.header}`}>
        
        {/* Main Tab Controls: Emoji, Stickers, Reactions */}
        <div className="flex items-center gap-1 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('emoji')}
            className={`px-3 py-1 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'emoji' ? styles.activeTab : styles.inactiveTab
            }`}
          >
            <Smile size={14} />
            <span>Emoji</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('stickers')}
            className={`px-3 py-1 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'stickers' ? styles.activeTab : styles.inactiveTab
            }`}
          >
            <ImageIcon size={14} />
            <span>Sticker</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reactions')}
            className={`px-3 py-1 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'reactions' ? styles.activeTab : styles.inactiveTab
            }`}
          >
            <Flame size={14} />
            <span>Reaksi</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
          title="Tutup Panel Emoji"
        >
          <X size={14} />
        </button>
      </div>

      {/* Search Bar for Emoji & Sticker */}
      <div className="px-3 pt-2.5 pb-1">
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Cari emoji ${platform}...`}
            className={`w-full rounded-xl py-1.5 pl-8 pr-3 text-xs focus:outline-none transition-all ${styles.searchBg}`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Quick Reactions Strip */}
      <div className="px-3 py-1.5 flex items-center justify-between border-b border-white/5 bg-black/10">
        <span className="text-[10px] font-bold text-slate-400 tracking-wide uppercase flex items-center gap-1">
          <Star size={10} className="text-amber-400" />
          Cepat:
        </span>
        <div className="flex items-center gap-1">
          {reactions.map((r, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onSelectEmoji(r)}
              className="text-base p-1 hover:scale-130 transition-transform active:scale-95 cursor-pointer rounded-lg hover:bg-white/10"
              title={`Kirim ${r}`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Body: Emoji View */}
      {activeTab === 'emoji' && (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Category Icons Switcher Bar */}
          {!searchQuery && (
            <div className="px-2 py-1 flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-white/5">
              {EMOJI_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`p-1.5 rounded-lg text-sm shrink-0 transition-all cursor-pointer ${
                    activeCategory === cat.id ? styles.catActive : styles.catInactive
                  }`}
                  title={cat.name}
                >
                  {cat.icon}
                </button>
              ))}
            </div>
          )}

          {/* Emoji Grid Stream */}
          <div className="flex-1 overflow-y-auto p-2 space-y-3 max-h-56 scrollbar-thin scrollbar-thumb-white/10">
            {displayedCategories.map((cat) => {
              if (!searchQuery && cat.id !== activeCategory) return null;
              return (
                <div key={cat.id} className="space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 px-1 uppercase tracking-wider flex items-center justify-between">
                    <span>{cat.name}</span>
                    <span className="font-mono text-[9px] opacity-70">{cat.emojis.length}</span>
                  </div>
                  <div className="grid grid-cols-8 gap-1">
                    {cat.emojis.map((emoji, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onSelectEmoji(emoji)}
                        className={`text-xl p-1.5 rounded-xl transition-all cursor-pointer flex items-center justify-center ${styles.itemHover}`}
                        title={emoji}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab Body: Stickers View */}
      {activeTab === 'stickers' && (
        <div className="flex-1 overflow-y-auto p-3 max-h-60 scrollbar-thin scrollbar-thumb-white/10 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span className="capitalize">{platform} Official Stickers</span>
            <span className="text-[10px] text-slate-400 bg-white/5 px-2 py-0.5 rounded-full">HD Packs</span>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {stickers.map((stk) => (
              <div
                key={stk.id}
                onClick={() => {
                  if (onSelectSticker) onSelectSticker(stk);
                  else onSelectEmoji(stk.emoji);
                }}
                className="group p-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all cursor-pointer flex flex-col items-center gap-1.5 text-center"
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-black/40 p-1 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <img src={stk.url} alt={stk.label} className="w-full h-full object-cover rounded-lg" />
                </div>
                <span className="text-[10px] text-slate-300 truncate w-full group-hover:text-white font-medium">
                  {stk.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Body: Quick Reactions View */}
      {activeTab === 'reactions' && (
        <div className="p-4 space-y-3 max-h-60 overflow-y-auto">
          <p className="text-xs font-bold text-slate-300">Reaksi Cepat untuk {platform}</p>
          <div className="grid grid-cols-4 gap-2">
            {reactions.map((r, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectEmoji(r)}
                className="p-3 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all hover:scale-105"
              >
                <span className="text-2xl">{r}</span>
                <span className="text-[10px] text-slate-400">Reaksi</span>
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
