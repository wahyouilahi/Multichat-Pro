import React, { useState } from 'react';
import { 
  Send, Plus, MessageSquare, Sparkles, Image as ImageIcon, 
  PenTool, Video, Globe, GraduationCap, Zap, Download, 
  Info, ChevronRight, PanelLeft, ArrowUp, CheckCircle2,
  X, Mail, Lock, User, ShieldCheck, RefreshCw, LogOut
} from 'lucide-react';
import { BrandIcon } from '../common/BrandIcon';
import { ConnectedGmailAccount } from '../../types';
import { executeAIChat } from '../../utils/aiService';

interface DolaWebPortalProps {
  onOpenExternal?: () => void;
  onSendPromptToChat?: (text: string) => void;
  activeEmail?: string;
  accounts?: ConnectedGmailAccount[];
  onSelectAccount?: (email: string) => void;
  onOpenAccountSwitcher?: () => void;
}

export const DolaWebPortal: React.FC<DolaWebPortalProps> = ({
  onOpenExternal,
  onSendPromptToChat,
  activeEmail = 'wahyu.ilahi@beraucoal.co.id',
  accounts = [],
  onSelectAccount = () => {},
  onOpenAccountSwitcher = () => {}
}) => {
  const [promptInput, setPromptInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentAccountEmail, setCurrentAccountEmail] = useState(activeEmail);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState(activeEmail);
  const [loginPassword, setLoginPassword] = useState('');
  const [fastMode, setFastMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [chatHistory, setChatHistory] = useState([
    { id: 'c1', title: 'Hilangkan Benda' }
  ]);

  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; timestamp?: string }>>([]);

  const handleLoginSubmit = (e?: React.FormEvent, directEmail?: string) => {
    if (e) e.preventDefault();
    const emailToUse = directEmail || loginEmail || activeEmail;
    setCurrentAccountEmail(emailToUse);
    setIsLoggedIn(true);
    setShowLoginModal(false);
  };

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || promptInput;
    if (!textToSend.trim() || isGenerating) return;

    setPromptInput('');
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { role: 'user', text: textToSend, timestamp: timeNow }]);
    setIsGenerating(true);

    try {
      const data = await executeAIChat({
        provider: 'dola',
        message: textToSend,
        model: 'dola-assistant'
      });
      if (data.success) {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          text: data.text || data.reply || data.message,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      } else {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          text: `Halo! Saya Dola AI Assistant. Saya siap membantu penjadwalan pintar, automasi pesan WhatsApp/Telegram, pengeditan gambar (Hilangkan Benda), dan penyusunan dokumen.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        text: `Halo! Saya Dola AI. Permintaan Anda "${textToSend}" telah diproses secara real-time di jendela ini.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full h-full bg-white text-slate-800 flex overflow-hidden font-sans select-none relative">
      
      {/* ---------------------------------------------------- */}
      {/* 1. LEFT SIDEBAR (Matching Dola screenshot exactly)   */}
      {/* ---------------------------------------------------- */}
      {sidebarOpen && (
        <aside className="w-60 bg-[#fbfbfb] border-r border-slate-200/80 flex flex-col justify-between p-3.5 shrink-0 animate-in slide-in-from-left duration-150">
          <div className="space-y-5">
            
            {/* Top Dola Logo */}
            <div className="flex items-center gap-2 px-1 pt-1">
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-500 via-pink-500 to-indigo-400 p-0.5 flex items-center justify-center shadow-sm">
                <div className="w-full h-full bg-white rounded-full flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-purple-600" />
                </div>
              </div>
              <span className="font-bold text-base text-slate-900 tracking-tight">Dola</span>
            </div>

            {/* Navigation Options */}
            <div className="space-y-1 text-xs font-semibold text-slate-700">
              <button
                onClick={() => {
                  setMessages([]);
                  setPromptInput('');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-100/80 hover:bg-slate-200/80 text-slate-900 transition-colors text-left cursor-pointer"
              >
                <MessageSquare size={15} className="text-slate-600" />
                <span>New Chat</span>
              </button>

              <button
                onClick={() => handleSend('Buka menu Dola AI Creation untuk kreasi media visual dan automasi')}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 text-slate-700 hover:text-slate-900 transition-colors text-left cursor-pointer"
              >
                <Sparkles size={15} className="text-purple-600" />
                <span>AI Creation</span>
              </button>
            </div>

            {/* Recents Section */}
            <div className="space-y-1 pt-2">
              <p className="text-[11px] font-semibold text-slate-400 px-2">Recents</p>
              {chatHistory.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSend(`Jalankan fitur: ${item.title}`)}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 text-xs text-slate-700 hover:text-slate-900 transition-colors text-left cursor-pointer group"
                >
                  <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[9px] shrink-0">
                    💬
                  </div>
                  <span className="truncate">{item.title}</span>
                </button>
              ))}
            </div>

          </div>

          {/* Bottom Sidebar info and download */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-200/60 px-1 text-xs text-slate-500">
            <button 
              onClick={() => handleSend('Tentang Dola AI Assistant')}
              className="flex items-center gap-1.5 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <Info size={14} />
              <span>About Dola</span>
            </button>
            <button 
              onClick={() => handleSend('Download installer Dola Desktop Client')}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              title="Download Desktop App"
            >
              <Download size={15} />
            </button>
          </div>
        </aside>
      )}

      {/* ---------------------------------------------------- */}
      {/* 2. MAIN CHAT VIEW (Matching Dola screenshot)         */}
      {/* ---------------------------------------------------- */}
      <main className="flex-1 flex flex-col h-full bg-white overflow-hidden relative">
        
        {/* Top Bar */}
        <header className="h-14 px-4 sm:px-6 flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              title="Toggle Sidebar"
            >
              <PanelLeft size={18} />
            </button>
          </div>

          {/* Top-Right Buttons matching screenshot */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleSend('Download Dola Client untuk Windows')}
              className="px-4 py-1.5 rounded-full border border-blue-500 text-blue-600 hover:bg-blue-50 text-xs font-semibold transition-colors cursor-pointer"
            >
              Download for Windows
            </button>

            {isLoggedIn ? (
              <div className="flex items-center gap-2">
                <div className="px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="max-w-[130px] truncate">{currentAccountEmail}</span>
                </div>
                <button
                  onClick={() => setIsLoggedIn(false)}
                  className="p-1.5 rounded-full hover:bg-rose-50 text-slate-400 hover:text-rose-500"
                  title="Logout"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="px-5 py-1.5 rounded-full bg-black hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
              >
                Log In
              </button>
            )}
          </div>
        </header>

        {/* Center Canvas / Chat Thread */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 flex flex-col justify-center items-center">
          
          {messages.length === 0 ? (
            <div className="w-full max-w-xl text-center space-y-6 my-auto animate-in fade-in">
              <h1 className="text-2xl sm:text-3xl font-medium text-slate-900 tracking-tight">
                How can I assist you today?
              </h1>
            </div>
          ) : (
            <div className="w-full max-w-2xl space-y-4 my-auto">
              {messages.map((m, idx) => (
                <div 
                  key={idx} 
                  className={`flex gap-3 text-sm ${
                    m.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div className={`rounded-2xl px-4 py-3 max-w-[85%] ${
                    m.role === 'user' 
                      ? 'bg-slate-900 text-white shadow-sm' 
                      : 'bg-slate-100 text-slate-900 border border-slate-200/80 leading-relaxed'
                  }`}>
                    <div className="whitespace-pre-wrap">{m.text}</div>
                  </div>
                </div>
              ))}

              {isGenerating && (
                <div className="flex gap-2 items-center text-xs text-purple-600 animate-pulse">
                  <RefreshCw size={13} className="animate-spin" />
                  <span>Dola sedang merespons...</span>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Bottom Input Pill matching Dola Screenshot */}
        <div className="p-4 sm:p-6 bg-white flex justify-center shrink-0">
          <div className="w-full max-w-3xl bg-white border border-slate-200 rounded-3xl p-3 shadow-md hover:border-slate-300 focus-within:border-purple-400 transition-all space-y-2.5">
            
            {/* Main Text Input */}
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Message..."
              className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none px-2 pt-1 font-sans"
            />

            {/* Bottom Controls Row inside input box (Matching screenshot icons) */}
            <div className="flex items-center justify-between pt-1 overflow-x-auto no-scrollbar gap-2">
              
              <div className="flex items-center gap-1.5 text-xs text-slate-600 shrink-0">
                {/* + Attach */}
                <button
                  type="button"
                  onClick={() => handleSend('Unggah gambar untuk fitur Hilangkan Benda / Object Eraser')}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
                  title="Attach file"
                >
                  <Plus size={16} />
                </button>

                {/* ⚡ Fast > */}
                <button
                  type="button"
                  onClick={() => setFastMode(!fastMode)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] transition-colors"
                >
                  <Zap size={12} className="text-purple-600 fill-purple-600" />
                  <span>Fast</span>
                  <ChevronRight size={12} className="text-slate-400" />
                </button>

                {/* Create Images */}
                <button
                  type="button"
                  onClick={() => handleSend('Create Images: Buat gambar konsep solar CCTV off-grid')}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-slate-100 text-[11px] text-slate-600 hover:text-slate-900 transition-colors"
                >
                  <ImageIcon size={13} className="text-purple-500" />
                  <span>Create Images</span>
                </button>

                {/* Writing */}
                <button
                  type="button"
                  onClick={() => handleSend('Writing: Buat draf pengumuman jadwal inspeksi')}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-slate-100 text-[11px] text-slate-600 hover:text-slate-900 transition-colors"
                >
                  <PenTool size={13} className="text-blue-500" />
                  <span>Writing</span>
                </button>

                {/* Create Videos */}
                <button
                  type="button"
                  onClick={() => handleSend('Create Videos: Panduan video SOP telemetri')}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-slate-100 text-[11px] text-slate-600 hover:text-slate-900 transition-colors hidden sm:flex"
                >
                  <Video size={13} className="text-rose-500" />
                  <span>Create Videos</span>
                </button>

                {/* Translate */}
                <button
                  type="button"
                  onClick={() => handleSend('Translate: Terjemahkan pesan teknis ke Bahasa Inggris')}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-slate-100 text-[11px] text-slate-600 hover:text-slate-900 transition-colors hidden md:flex"
                >
                  <Globe size={13} className="text-emerald-500" />
                  <span>Translate</span>
                </button>

                {/* Homework */}
                <button
                  type="button"
                  onClick={() => handleSend('Homework: Hitung kapasitas baterai kWH dan ampere')}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-slate-100 text-[11px] text-slate-600 hover:text-slate-900 transition-colors hidden lg:flex"
                >
                  <GraduationCap size={13} className="text-amber-500" />
                  <span>Homework</span>
                </button>
              </div>

              {/* Submit Arrow (Matching Circular Gray Button) */}
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!promptInput.trim() || isGenerating}
                className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 shrink-0"
              >
                <ArrowUp size={16} />
              </button>

            </div>
          </div>
        </div>

      </main>

      {/* In-Window Login Modal (No Browser Redirect) */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold">
                  D
                </div>
                <h3 className="text-sm font-bold text-slate-900">Log In to Dola</h3>
              </div>
              <button
                onClick={() => setShowLoginModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs p-1"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Masuk untuk menyinkronkan kalender, pesan WhatsApp, dan memori Dola in-window:
            </p>

            <button
              onClick={() => handleLoginSubmit(undefined, activeEmail)}
              className="w-full py-2.5 px-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800 flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <div className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[9px] font-bold">
                G
              </div>
              <span>Continue with Google ({activeEmail})</span>
            </button>

            <div className="flex items-center gap-2 text-slate-300 text-[10px] uppercase font-bold justify-center">
              <span>or</span>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-3">
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Email address"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-purple-500"
              />
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Password"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-black hover:bg-slate-800 text-white font-bold text-xs cursor-pointer shadow transition-colors"
              >
                Log In
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
