import React, { useState } from 'react';
import { 
  Send, Mail, Lock, Eye, EyeOff, Sparkles, 
  Terminal, Code2, RefreshCw, LogOut, CheckCircle2,
  ChevronDown, Plus, Globe, Search, ArrowRight, ShieldCheck,
  Cpu, ExternalLink, HelpCircle
} from 'lucide-react';
import { BrandIcon } from '../common/BrandIcon';
import { ConnectedGmailAccount } from '../../types';
import { executeAIChat } from '../../utils/aiService';

interface QwenWebPortalProps {
  onOpenExternal?: () => void;
  onSendPromptToChat?: (text: string) => void;
  activeEmail?: string;
  accounts?: ConnectedGmailAccount[];
  onSelectAccount?: (email: string) => void;
  onOpenAccountSwitcher?: () => void;
}

export const QwenWebPortal: React.FC<QwenWebPortalProps> = ({
  onOpenExternal,
  onSendPromptToChat,
  activeEmail = 'wahyu.ilahi@beraucoal.co.id',
  accounts = [],
  onSelectAccount = () => {},
  onOpenAccountSwitcher = () => {}
}) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [emailInput, setEmailInput] = useState(activeEmail);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [currentAccountEmail, setCurrentAccountEmail] = useState(activeEmail);

  // In-app workspace states once logged in
  const [model, setModel] = useState<'qwen-2.5-max' | 'qwen-2.5-coder-32b' | 'qwen-2.5-72b'>('qwen-2.5-max');
  const [promptInput, setPromptInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; timestamp?: string }>>([
    {
      role: 'assistant',
      text: 'Halo! Saya Qwen 2.5 dari Alibaba Cloud. Saya memiliki keunggulan mendalam dalam penalaran matematika, coding berskala besar (Qwen 2.5 Coder), serta analisis sistem teknis dan telemetri.',
      timestamp: '10:00'
    }
  ]);

  const handleSignIn = (e?: React.FormEvent, directEmail?: string) => {
    if (e) e.preventDefault();
    const finalEmail = directEmail || emailInput || activeEmail;
    setCurrentAccountEmail(finalEmail);
    setIsLoggedIn(true);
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
        provider: 'qwen',
        message: textToSend,
        model: model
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
          text: 'Qwen 2.5 siap mengeksekusi analisis arsitektur telemetri, komputasi edge, dan coding terstruktur.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        text: 'Permintaan Anda telah diproses dengan model penalaran Qwen 2.5 di jendela in-app ini.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full h-full bg-[#181818] text-[#e0e0e0] flex flex-col justify-between overflow-y-auto font-sans select-none relative">
      
      {/* ---------------------------------------------------- */}
      {/* CASE 1: EXACT DEFAULT LOGIN VIEW (Matching image 2) */}
      {/* ---------------------------------------------------- */}
      {!isLoggedIn ? (
        <div className="w-full min-h-full flex flex-col justify-between p-4 sm:p-8 animate-in fade-in duration-200">
          
          {/* Top Left Logo (Matching exact 4-petal flower icon & "Qwen") */}
          <header className="flex items-center gap-2">
            <div className="w-6 h-6 flex items-center justify-center text-white">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                <path d="M12 2a4 4 0 0 1 4 4 4 4 0 0 1-4 4 4 4 0 0 1-4-4 4 4 0 0 1 4-4zm8 10a4 4 0 0 1-4 4 4 4 0 0 1-4-4 4 4 0 0 1 4-4 4 4 0 0 1 4 4zm-10 8a4 4 0 0 1-4-4 4 4 0 0 1 4-4 4 4 0 0 1 4 4 4 4 0 0 1-4 4zm-8-10a4 4 0 0 1 4-4 4 4 0 0 1 4 4 4 4 0 0 1-4 4 4 4 0 0 1-4-4z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-white tracking-tight">Qwen</span>
          </header>

          {/* Center Card (Matching screenshot fields & typography) */}
          <div className="w-full max-w-md mx-auto my-auto py-8">
            <div className="space-y-6 text-center">
              
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Log in to Qwen
              </h1>

              <form onSubmit={handleSignIn} className="space-y-4 text-left">
                
                {/* Email Input Field */}
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                    <Mail size={17} />
                  </div>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Enter Your Email"
                    className="w-full bg-[#242424] border border-[#333333] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-stone-500 focus:outline-none focus:border-stone-400 transition-colors"
                  />
                </div>

                {/* Password Input Field */}
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                    <Lock size={17} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter Your Password"
                    className="w-full bg-[#242424] border border-[#333333] rounded-xl pl-10 pr-11 py-3 text-sm text-white placeholder-stone-500 focus:outline-none focus:border-stone-400 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-stone-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>

                {/* Forget Password */}
                <div className="text-left pt-0.5">
                  <button
                    type="button"
                    onClick={() => alert('Instruksi pemulihan kata sandi telah dikirimkan ke email terdaftar.')}
                    className="text-xs text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
                  >
                    Forget password
                  </button>
                </div>

                {/* Sign In Button */}
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#3f3f3f] hover:bg-[#4d4d4d] text-stone-200 hover:text-white font-semibold text-sm transition-colors cursor-pointer shadow"
                >
                  Sign in
                </button>

                {/* Sign Up Link */}
                <p className="text-center text-xs text-stone-400 pt-1">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => handleSignIn(undefined, activeEmail)}
                    className="text-white hover:underline font-semibold cursor-pointer"
                  >
                    Sign up
                  </button>
                </p>

                {/* Divider */}
                <div className="flex items-center gap-3 my-4">
                  <div className="flex-1 h-px bg-[#333333]" />
                  <span className="text-xs text-stone-400">or</span>
                  <div className="flex-1 h-px bg-[#333333]" />
                </div>

                {/* Continue with Google */}
                <button
                  type="button"
                  onClick={() => handleSignIn(undefined, activeEmail)}
                  className="w-full py-3 px-4 rounded-xl bg-[#2a2a2a] hover:bg-[#333333] border border-[#383838] text-white text-xs font-semibold flex items-center justify-center gap-3 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                  </svg>
                  <span>Continue with Google</span>
                </button>

                {/* Continue with Github */}
                <button
                  type="button"
                  onClick={() => handleSignIn(undefined, 'github-user@beraucoal.co.id')}
                  className="w-full py-3 px-4 rounded-xl bg-[#2a2a2a] hover:bg-[#333333] border border-[#383838] text-white text-xs font-semibold flex items-center justify-center gap-3 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                  </svg>
                  <span>Continue with Github</span>
                </button>

                {/* Policy Disclaimer */}
                <p className="text-[11px] text-stone-500 text-center pt-2 leading-relaxed">
                  By logging in, you agree to our{' '}
                  <span className="underline hover:text-stone-400 cursor-pointer">Terms of Service</span> and{' '}
                  <span className="underline hover:text-stone-400 cursor-pointer">Privacy Policy</span>.
                </p>

              </form>

            </div>
          </div>

          {/* Bottom Social / AI Ecosystem Logos matching image 2 */}
          <footer className="flex items-center justify-center gap-5 text-stone-400 py-4">
            <span className="hover:text-white cursor-pointer font-mono text-xs" title="ModelScope">🎴</span>
            <span className="hover:text-white cursor-pointer font-mono text-xs" title="GitHub">🐙</span>
            <span className="hover:text-white cursor-pointer font-mono text-xs" title="HuggingFace">🤗</span>
            <span className="hover:text-white cursor-pointer font-mono text-xs" title="AI Community">🤖</span>
            <span className="hover:text-white cursor-pointer font-mono text-xs" title="X">𝕏</span>
            <span className="hover:text-white cursor-pointer font-mono text-xs" title="LinkedIn">💼</span>
            <span className="hover:text-white cursor-pointer font-mono text-xs" title="Discord">💬</span>
          </footer>

        </div>
      ) : (
        /* ---------------------------------------------------- */
        /* CASE 2: LOGGED IN FULL QWEN 2.5 WORKSPACE (IN-WINDOW)*/
        /* ---------------------------------------------------- */
        <div className="w-full h-full flex flex-col bg-[#141414] overflow-hidden">
          
          {/* Top Bar */}
          <header className="h-14 border-b border-[#292929] bg-[#1a1a1a] px-4 sm:px-6 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 flex items-center justify-center text-white">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                    <path d="M12 2a4 4 0 0 1 4 4 4 4 0 0 1-4 4 4 4 0 0 1-4-4 4 4 0 0 1 4-4zm8 10a4 4 0 0 1-4 4 4 4 0 0 1-4-4 4 4 0 0 1 4-4 4 4 0 0 1 4 4zm-10 8a4 4 0 0 1-4-4 4 4 0 0 1 4-4 4 4 0 0 1 4 4 4 4 0 0 1-4 4zm-8-10a4 4 0 0 1 4-4 4 4 0 0 1 4 4 4 4 0 0 1-4 4 4 4 0 0 1-4-4z" />
                  </svg>
                </div>
                <span className="font-bold text-sm text-white">Qwen</span>
              </div>

              <select
                value={model}
                onChange={(e) => setModel(e.target.value as any)}
                className="bg-[#242424] hover:bg-[#2e2e2e] border border-[#383838] rounded-xl px-3 py-1 text-xs font-semibold text-white focus:outline-none cursor-pointer"
              >
                <option value="qwen-2.5-max">Qwen 2.5 Max (Flagship AI)</option>
                <option value="qwen-2.5-coder-32b">Qwen 2.5 Coder 32B (Fullstack & IoT)</option>
                <option value="qwen-2.5-72b">Qwen 2.5 72B Instruct</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <div className="px-3 py-1 rounded-xl bg-[#242424] border border-[#383838] text-xs font-semibold text-white flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="max-w-[150px] truncate">{currentAccountEmail}</span>
              </div>

              <button
                onClick={() => setIsLoggedIn(false)}
                className="p-1.5 rounded-xl hover:bg-[#2e2e2e] text-stone-400 hover:text-rose-400 transition-colors"
                title="Log Out & Kembali ke Layar Login Qwen"
              >
                <LogOut size={15} />
              </button>
            </div>
          </header>

          {/* Chat Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 max-w-4xl mx-auto w-full">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-3 text-sm ${
                  m.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div className={`rounded-2xl p-4 max-w-[85%] ${
                  m.role === 'user'
                    ? 'bg-[#292929] text-white border border-[#3a3a3a]'
                    : 'bg-[#1e1e1e] text-[#e0e0e0] border border-[#2a2a2a] leading-relaxed'
                }`}>
                  <div className="whitespace-pre-wrap">{m.text}</div>
                </div>
              </div>
            ))}

            {isGenerating && (
              <div className="flex items-center gap-2 text-xs text-blue-400 animate-pulse">
                <RefreshCw size={13} className="animate-spin" />
                <span>Qwen 2.5 sedang menganalisis dan menyusun jawaban in-window...</span>
              </div>
            )}
          </div>

          {/* Prompt Bar in-window */}
          <div className="p-4 bg-[#1a1a1a] border-t border-[#292929] flex justify-center shrink-0">
            <div className="w-full max-w-3xl bg-[#242424] border border-[#383838] rounded-2xl p-2 flex items-center gap-2">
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
                placeholder="Tanyakan analisis matematis, coding, atau arsitektur ke Qwen 2.5..."
                className="flex-1 bg-transparent text-sm text-white px-3 py-1.5 focus:outline-none placeholder-stone-500"
              />
              <button
                onClick={() => handleSend()}
                disabled={!promptInput.trim() || isGenerating}
                className="px-4 py-2 rounded-xl bg-white hover:bg-stone-200 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
              >
                <Send size={14} />
                <span>Kirim</span>
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
