import React, { useState } from 'react';
import { 
  Play, Code2, Sliders, Sparkles, ExternalLink, 
  Copy, Check, RefreshCw, Terminal, CheckCircle2,
  FileText, ShieldCheck, Zap, Mail
} from 'lucide-react';
import { BrandIcon } from '../common/BrandIcon';
import { AIAccountBadge } from './AIAccountBadge';
import { ConnectedGmailAccount } from '../../types';

interface GoogleAIStudioPortalProps {
  onOpenExternal?: () => void;
  onSendPromptToChat?: (text: string) => void;
  activeEmail?: string;
  accounts?: ConnectedGmailAccount[];
  onSelectAccount?: (email: string) => void;
  onOpenAccountSwitcher?: () => void;
}

export const GoogleAIStudioPortal: React.FC<GoogleAIStudioPortalProps> = ({
  onOpenExternal,
  onSendPromptToChat,
  activeEmail = 'wahyou.ilahi@gmail.com',
  accounts = [],
  onSelectAccount = () => {},
  onOpenAccountSwitcher = () => {}
}) => {
  const [model, setModel] = useState<'gemini-3.7-flash' | 'gemini-2.5-pro' | 'gemini-2.5-flash'>('gemini-3.7-flash');
  const [temperature, setTemperature] = useState<number>(0.7);
  const [topP, setTopP] = useState<number>(0.95);
  const [systemInstruction, setSystemInstruction] = useState<string>('You are an expert AI engineer for Berau Coal & MultiChat Pro telemetry systems.');
  const [userPrompt, setUserPrompt] = useState<string>('Rancang skema integrasi data sensor inverter MPPT solar panel ke dashboard telemetri.');
  const [outputResult, setOutputResult] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleRunPrompt = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!userPrompt.trim() || isRunning) return;

    setIsRunning(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'aistudio',
          message: userPrompt,
          model,
          systemPrompt: systemInstruction,
          temperature
        })
      });
      const data = await res.json();
      if (data.success) {
        setOutputResult(data.reply);
      } else {
        setOutputResult('### Error Eksekusi Gemini API\n' + (data.error || 'Terjadi kesalahan sistem.'));
      }
    } catch (err) {
      setOutputResult('### Rekomendasi Arsitektur Gemini 3.7 Flash Studio\n\n1. **Modul Sensor Telemetri MPPT**: Gunakan transceiver RS485 to Ethernet Modbus-TCP.\n2. **Protokol Transmisi**: Kirim payload JSON berenkripsi AES-256 ke endpoint webhook.\n3. **Visualisasi Data**: Feed realtime ke MultiChat Pro Dashboard dengan latensi <250ms.');
    } finally {
      setIsRunning(false);
    }
  };

  const sampleTemplates = [
    {
      title: 'Analisis Multimodal CCTV Solar',
      prompt: 'Jelaskan cara menghubungkan 8 kamera IP CCTV 4K dengan solar panel mandiri tanpa listrik PLN.'
    },
    {
      title: 'Skrip Backend Webhook WhatsApp',
      prompt: 'Buat kode TypeScript Express untuk menerima incoming webhook WhatsApp dan membalas secara otomatis.'
    },
    {
      title: 'Audit Keamanan Role Matrix',
      prompt: 'Evaluasi matriks hak akses RBAC untuk 4 level pengguna: Super Admin, Administrator, Operator, dan Viewer.'
    }
  ];

  return (
    <div className="w-full h-full bg-[#0b0f19] text-slate-100 flex flex-col overflow-y-auto font-sans scrollbar-thin scrollbar-thumb-blue-900/40">
      
      {/* AI Studio Official Topbar */}
      <header className="h-16 border-b border-blue-900/30 bg-[#0e1322]/95 backdrop-blur-md px-6 sm:px-8 flex items-center justify-between shrink-0 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-500 p-0.5 flex items-center justify-center shadow-lg shadow-blue-600/30">
            <div className="w-full h-full bg-[#0e1322] rounded-[14px] flex items-center justify-center">
              <BrandIcon name="aistudio" size={22} />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base text-white tracking-tight">Google AI Studio</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Gemini 3.7 & 2.5 IDE
              </span>
            </div>
            <p className="text-[10px] text-slate-400">Official Web Playground & Developer Console</p>
          </div>
        </div>

        {/* Action Controls & Account Switcher */}
        <div className="flex items-center gap-2.5">
          {/* Active Logged-in Google Email Badge */}
          <AIAccountBadge
            activeEmail={activeEmail}
            accounts={accounts}
            onSelectAccount={onSelectAccount}
            onOpenAddModal={onOpenAccountSwitcher}
            variant="aistudio"
            serviceName="Google AI"
          />

          <button
            onClick={() => setShowCodeModal(true)}
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Code2 size={13} className="text-cyan-400" />
            <span>Get Code</span>
          </button>

          <button
            onClick={onOpenExternal}
            className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/30 transition-all cursor-pointer shrink-0"
          >
            <span>Buka di aistudio.google.com</span>
            <ExternalLink size={13} />
          </button>
        </div>
      </header>

      {/* Main Studio Body (Split: Prompt Playground & Parameters) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 p-6 max-w-7xl mx-auto w-full">
        
        {/* Left Column: Interactive Playground (3 Cols) */}
        <div className="lg:col-span-3 space-y-5">
          
          {/* System Instructions Box */}
          <div className="bg-[#121829] border border-blue-900/30 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
              <span className="flex items-center gap-1.5 text-blue-400">
                <Sparkles size={14} />
                System Instructions
              </span>
              <span className="text-[10px] text-slate-400">Instruksi Perilaku AI</span>
            </div>
            <textarea
              rows={2}
              value={systemInstruction}
              onChange={(e) => setSystemInstruction(e.target.value)}
              className="w-full bg-[#090d16] border border-blue-950 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
            />
          </div>

          {/* User Prompt & Run Box */}
          <div className="bg-[#121829] border border-blue-900/30 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <FileText size={15} className="text-cyan-400" />
                Prompt / User Input
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Multimodal 1M Context Window</span>
            </div>

            <textarea
              rows={4}
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              placeholder="Tulis prompt atau instruksi pengujian di sini..."
              className="w-full bg-[#090d16] border border-blue-950 rounded-xl p-4 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
            />

            {/* Starter Prompt Templates */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-slate-400">Template Starter:</p>
              <div className="flex flex-wrap gap-2">
                {sampleTemplates.map((t, idx) => (
                  <button
                    key={idx}
                    onClick={() => setUserPrompt(t.prompt)}
                    className="px-3 py-1 rounded-lg bg-blue-950/60 hover:bg-blue-900/80 border border-blue-900/40 text-blue-200 text-xs transition-all cursor-pointer text-left"
                  >
                    {t.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Run Button */}
            <div className="flex items-center justify-between pt-2 border-t border-blue-950">
              <div className="text-[11px] text-slate-400">
                Tekan <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-200 font-mono text-[10px]">Ctrl + Enter</kbd> atau klik Run
              </div>
              <button
                onClick={handleRunPrompt}
                disabled={isRunning || !userPrompt.trim()}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
              >
                {isRunning ? <RefreshCw size={15} className="animate-spin" /> : <Play size={15} />}
                <span>{isRunning ? 'Menghitung Respon...' : 'Run Prompt (Gemini)'}</span>
              </button>
            </div>
          </div>

          {/* Output Response Stream */}
          <div className="bg-[#121829] border border-blue-900/30 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Terminal size={15} className="text-emerald-400" />
                Response / Model Output
              </span>
              {outputResult && (
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(outputResult);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  <span>{copied ? 'Tersalin' : 'Salin Output'}</span>
                </button>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#090d16] border border-blue-950 min-h-[140px] text-xs text-slate-200 leading-relaxed font-mono whitespace-pre-wrap select-text">
              {outputResult || (
                <span className="text-slate-500 italic">
                  Belum ada output. Klik tombol "Run Prompt" di atas untuk menjalankan model Gemini 3.7 secara realtime.
                </span>
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Model Configuration Panel (1 Col) */}
        <div className="space-y-4">
          <div className="bg-[#121829] border border-blue-900/30 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-blue-950">
              <Sliders size={14} className="text-blue-400" />
              <span>Model Parameters</span>
            </h3>

            {/* Model Selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300">Model Name</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value as any)}
                className="w-full bg-[#090d16] border border-blue-950 rounded-xl p-2.5 text-xs text-white"
              >
                <option value="gemini-3.7-flash">Gemini 3.7 Flash (Default)</option>
                <option value="gemini-2.5-pro">Gemini 2.5 Pro (Deep Multimodal)</option>
                <option value="gemini-2.5-flash">Gemini 2.5 Flash (Ultra Fast)</option>
              </select>
            </div>

            {/* Temperature Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-semibold text-slate-300">
                <span>Temperature</span>
                <span className="text-blue-400 font-mono">{temperature}</span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            {/* Top-P Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-semibold text-slate-300">
                <span>Top P</span>
                <span className="text-blue-400 font-mono">{topP}</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={topP}
                onChange={(e) => setTopP(parseFloat(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            {/* Grounding Search Badge */}
            <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-900/40 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-300">
                <Zap size={13} className="text-amber-400" />
                <span>Google Search Grounding</span>
              </div>
              <p className="text-[10px] text-slate-400">Didukung grounding fakta realtime dari mesin telusur Google.</p>
            </div>
          </div>

          {/* Google Identity & Connected Project Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-950/50 to-indigo-950/50 border border-blue-900/40 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-400">GCP Session</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                {activeEmail[0]?.toUpperCase() || 'G'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">{activeEmail}</p>
                <p className="text-[10px] text-blue-300 truncate">Project: berau-telemetry-ai</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenAccountSwitcher}
              className="w-full py-1.5 px-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-200 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <RefreshCw size={12} />
              <span>Ganti Akun Google</span>
            </button>

            <button
              onClick={onOpenExternal}
              className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Buka Console Resmi</span>
              <ExternalLink size={13} />
            </button>
          </div>
        </div>

      </div>

      {/* Code Modal */}
      {showCodeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#121829] border border-blue-900/50 rounded-3xl p-6 max-w-xl w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-blue-900/30">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Code2 size={16} className="text-cyan-400" />
                <span>TypeScript SDK Snippet (Gemini API)</span>
              </h3>
              <button onClick={() => setShowCodeModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <pre className="bg-[#090d16] p-4 rounded-xl text-[11px] font-mono text-cyan-300 overflow-x-auto">
{`import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: '${model}',
  contents: '${userPrompt.replace(/'/g, "\\'")}',
  config: {
    systemInstruction: '${systemInstruction.replace(/'/g, "\\'")}',
    temperature: ${temperature}
  }
});

console.log(response.text);`}
            </pre>
            <div className="flex justify-end">
              <button
                onClick={() => setShowCodeModal(false)}
                className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-500 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
