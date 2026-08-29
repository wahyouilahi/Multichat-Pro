import React, { useState } from 'react';
import { 
  Library, Search, Plus, Copy, Star, 
  Trash2, Edit3, Sparkles, Tag, ArrowRight,
  SlidersHorizontal, Check, ExternalLink, Play
} from 'lucide-react';
import { PromptTemplate } from '../types';

interface PromptLibraryPageProps {
  prompts: PromptTemplate[];
  onAddPrompt: (prompt: Omit<PromptTemplate, 'id' | 'usageCount' | 'createdAt'>) => void;
  onDeletePrompt: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onRunInCompare: (promptContent: string) => void;
  onRunInAIChat: (promptContent: string) => void;
}

export const PromptLibraryPage: React.FC<PromptLibraryPageProps> = ({
  prompts = [],
  onAddPrompt,
  onDeletePrompt,
  onToggleFavorite,
  onRunInCompare,
  onRunInAIChat
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);
  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New prompt form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<any>('CCTV & Solar');
  const [newContent, setNewContent] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTags, setNewTags] = useState('');

  const categories = [
    'All',
    'CCTV & Solar',
    'Technical',
    'Network',
    'Programming',
    'Marketing',
    'Management',
    'Office',
    'Translation',
    'General AI'
  ];

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    triggerToast('Prompt copied to clipboard');
  };

  const handleCreatePrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    onAddPrompt({
      title: newTitle,
      category: newCategory,
      content: newContent,
      description: newDescription || 'Custom enterprise prompt',
      tags: newTags.split(',').map(t => t.trim()).filter(Boolean),
      isFavorite: false
    });

    setNewTitle('');
    setNewContent('');
    setNewDescription('');
    setNewTags('');
    setShowNewModal(false);
    triggerToast('New prompt added to library');
  };

  const filteredPrompts = (prompts || []).filter(p => {
    if (!p) return false;
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesFav = !onlyFavorites || p.isFavorite;
    const matchesSearch = (p.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (p.content || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (p.tags || []).some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesFav && matchesSearch;
  });

  return (
    <div className="w-full h-full overflow-y-auto p-4 sm:p-6 md:p-8" id="prompt-library-container">
      <div className="max-w-7xl mx-auto space-y-6 pb-24">
      
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-2xl flex items-center gap-2 animate-in fade-in">
          <Sparkles size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-1.5">
            <Library size={14} />
            OmniDesk Enterprise Prompt Repository
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Prompt Library
          </h1>
          <p className="text-xs text-slate-400">
            Curated system prompts for technical engineering, CCTV sizing, IT support, code review, and B2B communications.
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all cursor-pointer shrink-0"
          id="btn-create-new-prompt"
        >
          <Plus size={16} />
          <span>New Prompt</span>
        </button>
      </div>

      {/* Search & Category Filter Tabs */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search prompts by title, keywords, technical tags..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          <button
            onClick={() => setOnlyFavorites(!onlyFavorites)}
            className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
              onlyFavorites 
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Star size={14} fill={onlyFavorites ? 'currentColor' : 'none'} />
            <span>Favorites</span>
          </button>
        </div>

        {/* Category Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Prompts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPrompts.map((p) => (
          <div
            key={p.id}
            className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 flex flex-col justify-between transition-all group shadow-md"
            id={`prompt-card-${p.id}`}
          >
            <div>
              <div className="flex justify-between items-start mb-3">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {p.category}
                </span>

                <button
                  onClick={() => onToggleFavorite(p.id)}
                  className={`p-1 rounded-lg transition-colors ${
                    p.isFavorite ? 'text-amber-400' : 'text-slate-400 hover:text-white'
                  }`}
                  title="Favorite"
                >
                  <Star size={16} fill={p.isFavorite ? 'currentColor' : 'none'} />
                </button>
              </div>

              <h3 className="text-white text-sm font-bold group-hover:text-blue-400 transition-colors leading-snug">
                {p.title}
              </h3>
              
              <p className="text-slate-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">
                {p.description}
              </p>

              <div className="mt-4 p-3 bg-slate-950/80 border border-slate-800/80 rounded-2xl text-[11px] text-slate-300 font-mono line-clamp-4 leading-relaxed">
                {p.content}
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {p.tags.map((t) => (
                  <span key={t} className="text-[10px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-md">
                    #{t}
                  </span>
                ))}
              </div>
            </div>

            {/* Card Actions */}
            <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleCopy(p.content)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 transition-colors"
                  title="Copy prompt text"
                >
                  <Copy size={13} />
                </button>
                <button
                  onClick={() => onDeletePrompt(p.id)}
                  className="p-2 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition-colors"
                  title="Delete prompt"
                >
                  <Trash2 size={13} />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onRunInAIChat(p.content)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold flex items-center gap-1 border border-slate-700 transition-colors"
                  title="Run in single AI Chat"
                >
                  <Play size={12} />
                  <span>Chat</span>
                </button>
                <button
                  onClick={() => onRunInCompare(p.content)}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-semibold flex items-center gap-1 border border-amber-500/30 transition-colors"
                  title="Broadcast to AI Compare Mode"
                >
                  <Sparkles size={12} />
                  <span>Compare</span>
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* New Prompt Modal */}
      {showNewModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-xl w-full space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-white">Create New Prompt Template</h3>
              <button onClick={() => setShowNewModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreatePrompt} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Prompt Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. CCTV Solar Sizing Calculator"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  >
                    {categories.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Tags (Comma separated)</label>
                  <input
                    type="text"
                    value={newTags}
                    onChange={(e) => setNewTags(e.target.value)}
                    placeholder="Solar, CCTV, Offgrid"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Short Description</label>
                <input
                  type="text"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Technical sizing calculation guide"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Prompt Instructions / Content</label>
                <textarea
                  required
                  rows={4}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Detail instruction for the AI..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold"
                >
                  Save Prompt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      </div>
    </div>
  );
};
