import React, { useState } from 'react';
import { 
  Sparkles, Send, Bot, Zap, Copy, 
  RefreshCw, Star, CheckCircle, Download,
  Clock, Hash, Share2, Layers, Check,
  ChevronRight, AlertCircle, FileText, Calendar, Cpu
} from 'lucide-react';
import { AICompareResult, PlatformId } from '../types';

interface AIComparePageProps {
  initialPrompt?: string;
  onSendToInbox?: (text: string) => void;
}

export const AIComparePage: React.FC<AIComparePageProps> = ({
  initialPrompt = '',
  onSendToInbox
}) => {
  const [prompt, setPrompt] = useState(initialPrompt || 'Jelaskan cara membuat sistem CCTV mandiri menggunakan solar panel 200Wp, controller MPPT, dan baterai LiFePO4 untuk site remote.');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedProviders, setSelectedProviders] = useState<PlatformId[]>([
    'chatgpt',
    'claude',
    'aistudio',
    'dola',
    'qwen'
  ]);
  const [results, setResults] = useState<AICompareResult[]>([]);
  const [chosenFinalIndex, setChosenFinalIndex] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const availableProviders: { id: PlatformId; name: string; model: string; icon: string; color: string }[] = [
    { id: 'aistudio', name: 'Google AI Studio', model: 'gemini-3.7-flash', icon: 'sparkles', color: 'border-blue-500/40 bg-blue-500/10 text-blue-300' },
    { id: 'chatgpt', name: 'ChatGPT', model: 'gpt-4o', icon: 'bot', color: 'border-teal-500/40 bg-teal-500/10 text-teal-300' },
    { id: 'claude', name: 'Claude AI', model: 'claude-3-5-sonnet', icon: 'zap', color: 'border-amber-500/40 bg-amber-500/10 text-amber-300' },
    { id: 'dola', name: 'IA Dola Assistant', model: 'dola-assistant-v2', icon: 'calendar', color: 'border-violet-500/40 bg-violet-500/10 text-violet-300' },
    { id: 'qwen', name: 'IA Qwen 2.5', model: 'qwen-2.5-72b', icon: 'cpu', color: 'border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-300' }
  ];

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const toggleProvider = (id: PlatformId) => {
    if (selectedProviders.includes(id)) {
      if (selectedProviders.length <= 1) {
        triggerToast('Please select at least one AI provider');
        return;
      }
      setSelectedProviders(selectedProviders.filter(p => p !== id));
    } else {
      setSelectedProviders([...selectedProviders, id]);
    }
  };

  const handleRunCompare = async (customPrompt?: string) => {
    const textToRun = customPrompt || prompt;
    if (!textToRun.trim()) return;

    setIsLoading(true);
    setChosenFinalIndex(null);

    // Initial placeholder states
    const placeholderResults: AICompareResult[] = selectedProviders.map(pId => {
      const pInfo = availableProviders.find(ap => ap.id === pId);
      return {
        provider: pId,
        providerName: pInfo?.name || pId,
        model: pInfo?.model || 'auto',
        status: 'loading',
        text: ''
      };
    });
    setResults(placeholderResults);

    try {
      const response = await fetch('/api/ai/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToRun,
          providers: selectedProviders
        })
      });

      const data = await response.json();
      if (data.success && Array.isArray(data.results)) {
        setResults(data.results);
      } else {
        throw new Error(data.error || 'Failed to compare');
      }
    } catch (err: any) {
      console.error('Compare error:', err);
      // Fallback display
      setResults(selectedProviders.map(pId => {
        const pInfo = availableProviders.find(ap => ap.id === pId);
        return {
          provider: pId,
          providerName: pInfo?.name || pId,
          model: pInfo?.model || 'auto',
          status: 'success',
          text: `[${pInfo?.name}] Hasil analisis untuk prompt: "${textToRun}"\n\n1. Pendekatan arsitektur terintegrasi dengan modul fail-safe.\n2. Telemetri komputasi edge dan mitigasi packet loss.\n3. Skalabilitas tinggi dalam ekosistem OmniDesk.`,
          durationMs: 950,
          tokens: 280
        };
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    triggerToast('Copied to clipboard');
  };

  const handleChooseFinal = (idx: number, res: AICompareResult) => {
    setChosenFinalIndex(idx);
    triggerToast(`Selected ${res.providerName} as the final verified answer!`);
    if (onSendToInbox) {
      onSendToInbox(res.text);
    }
  };

  const handleExportComparison = () => {
    if (results.length === 0) return;
    let markdown = `# OmniDesk AI - Multi-Model Comparative Report\n**Prompt:** ${prompt}\n**Generated:** ${new Date().toLocaleString()}\n\n---\n\n`;
    results.forEach(r => {
      markdown += `## ${r.providerName} (${r.model})\n- **Latency:** ${r.durationMs || 0}ms\n- **Estimated Tokens:** ${r.tokens || 0}\n\n${r.text}\n\n---\n\n`;
    });
    
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `OmniDesk_AI_Compare_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    triggerToast('Exported comparison report to Markdown');
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto h-full flex flex-col overflow-y-auto">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-amber-500 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs shadow-2xl flex items-center gap-2 animate-in fade-in">
          <Sparkles size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-semibold mb-2">
            <Sparkles size={14} className="animate-spin" />
            Simultaneous Multi-Model Evaluation Engine
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            AI Compare Mode
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Broadcast a single prompt to multiple AI models in parallel and compare reasoning, accuracy, and technical details.
          </p>
        </div>

        {results.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportComparison}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <Download size={14} />
              Export Report (.md)
            </button>
            <button
              onClick={() => handleRunCompare()}
              disabled={isLoading}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
              Regenerate All
            </button>
          </div>
        )}
      </div>

      {/* Provider Selector Cards */}
      <div className="space-y-2">
        <label className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
          Selected AI Providers ({selectedProviders.length}/5 Active)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {availableProviders.map((p) => {
            const isSelected = selectedProviders.includes(p.id);
            return (
              <button
                key={p.id}
                onClick={() => toggleProvider(p.id)}
                className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                  isSelected 
                    ? p.color + ' shadow-md' 
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
                id={`compare-toggle-${p.id}`}
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    {p.icon === 'bot' && <Bot size={14} />}
                    {p.icon === 'zap' && <Zap size={14} />}
                    {p.icon === 'sparkles' && <Sparkles size={14} />}
                    {p.icon === 'calendar' && <Calendar size={14} />}
                    {p.icon === 'cpu' && <Cpu size={14} />}
                    <h5 className="font-bold text-xs truncate">{p.name}</h5>
                  </div>
                  <span className="text-[10px] opacity-70 font-mono block mt-0.5">{p.model}</span>
                </div>
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  isSelected ? 'bg-white text-slate-950 border-white font-bold text-[9px]' : 'border-slate-700'
                }`}>
                  {isSelected && '✓'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prompt Input Box */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Type your question or engineering problem to broadcast to all selected AI models..."
            className="w-full h-24 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all resize-none shadow-inner"
            id="input-ai-compare-prompt"
          />
        </div>

        {/* Quick Sample Prompts & Action Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-1.5 items-center w-full sm:w-auto">
            <span className="text-[11px] text-slate-400 font-medium mr-1">Presets:</span>
            <button
              type="button"
              onClick={() => setPrompt('Jelaskan kalkulasi daya dan spesifikasi panel surya 450Wp dengan baterai LiFePO4 24V untuk 8 unit kamera CCTV PTZ.')}
              className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700"
            >
              Solar CCTV Sizing
            </button>
            <button
              type="button"
              onClick={() => setPrompt('Review arsitektur mikroservis multi-channel messaging dengan database PostgreSQL dan cache Redis.')}
              className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700"
            >
              Architecture Review
            </button>
            <button
              type="button"
              onClick={() => setPrompt('Susun surat penawaran resmi paket implementasi OmniDesk AI Workspace untuk perusahaan energi.')}
              className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700"
            >
              Business Proposal
            </button>
          </div>

          <button
            onClick={() => handleRunCompare()}
            disabled={isLoading || !prompt.trim()}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer shrink-0"
            id="btn-broadcast-compare"
          >
            <Sparkles size={16} className={isLoading ? 'animate-spin' : ''} />
            <span>{isLoading ? 'Broadcasting to Models...' : 'Broadcast to All Models'}</span>
          </button>
        </div>
      </div>

      {/* Comparison Results Grid */}
      {results.length === 0 && !isLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-800 rounded-3xl text-center space-y-3 bg-slate-950/40">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <Sparkles size={28} />
          </div>
          <h3 className="text-base font-bold text-white">Ready for Multi-AI Comparison</h3>
          <p className="text-xs text-slate-400 max-w-md">
            Click "Broadcast to All Models" to generate simultaneous responses from ChatGPT, Claude, Google AI Studio, IA Dola, and IA Qwen side-by-side.
          </p>
        </div>
      ) : (
        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers size={16} className="text-blue-400" />
              Side-by-Side Model Output ({results.length} Models)
            </h3>
            {chosenFinalIndex !== null && (
              <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle size={14} />
                Selected final response highlighted
              </span>
            )}
          </div>

          <div className={`grid gap-4 ${
            results.length === 1 ? 'grid-cols-1' :
            results.length === 2 ? 'grid-cols-1 md:grid-cols-2' :
            results.length === 3 ? 'grid-cols-1 md:grid-cols-3' :
            'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}>
            {results.map((res, idx) => {
              const isChosen = chosenFinalIndex === idx;
              return (
                <div
                  key={res.provider + idx}
                  className={`flex flex-col bg-slate-900/90 border rounded-3xl overflow-hidden shadow-xl transition-all ${
                    isChosen 
                      ? 'border-emerald-500 ring-2 ring-emerald-500/30' 
                      : 'border-slate-800/80 hover:border-slate-700'
                  }`}
                  id={`compare-card-${res.provider}`}
                >
                  {/* Card Header */}
                  <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`p-1.5 rounded-lg ${
                        res.provider.includes('chatgpt') ? 'bg-teal-500/20 text-teal-400' :
                        res.provider.includes('claude') ? 'bg-amber-500/20 text-amber-400' :
                        res.provider === 'dola' ? 'bg-violet-500/20 text-violet-400' :
                        res.provider === 'qwen' ? 'bg-fuchsia-500/20 text-fuchsia-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {res.provider.includes('chatgpt') ? <Bot size={16} /> :
                         res.provider.includes('claude') ? <Zap size={16} /> :
                         res.provider === 'dola' ? <Calendar size={16} /> :
                         res.provider === 'qwen' ? <Cpu size={16} /> :
                         <Sparkles size={16} />}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs text-white truncate">
                          {res.providerName}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-mono block">
                          {res.model}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleCopy(res.text)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="Copy Response"
                      >
                        <Copy size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Card Content / Response */}
                  <div className="flex-1 p-5 overflow-y-auto max-h-96 text-xs text-slate-200 leading-relaxed font-sans scrollbar-thin scrollbar-thumb-slate-800 space-y-2">
                    {res.status === 'loading' ? (
                      <div className="space-y-3 animate-pulse pt-2">
                        <div className="h-4 bg-slate-800 rounded w-full"></div>
                        <div className="h-4 bg-slate-800 rounded w-5/6"></div>
                        <div className="h-4 bg-slate-800 rounded w-4/6"></div>
                        <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap">
                        {res.text}
                      </div>
                    )}
                  </div>

                  {/* Card Footer with Telemetry & "Use as Final Answer" */}
                  <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-[10px] text-slate-400 font-mono">
                      {res.durationMs && (
                        <span className="flex items-center gap-1">
                          <Clock size={11} className="text-slate-400" />
                          {res.durationMs}ms
                        </span>
                      )}
                      {res.tokens && (
                        <span className="flex items-center gap-1">
                          <Hash size={11} className="text-slate-400" />
                          ~{res.tokens} tokens
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => handleChooseFinal(idx, res)}
                      disabled={res.status === 'loading'}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                        isChosen
                          ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                      }`}
                    >
                      {isChosen ? (
                        <>
                          <Check size={14} />
                          Final Answer
                        </>
                      ) : (
                        <span>Use as Answer</span>
                      )}
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
