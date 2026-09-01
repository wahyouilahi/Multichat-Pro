import React, { useState, useEffect } from 'react';
import { 
  QrCode, RefreshCw, Smartphone, ExternalLink, ShieldCheck, 
  CheckCircle2, Copy, Check, Download, Laptop, AlertCircle, 
  PhoneCall, ArrowRight, MessageSquare, Lock, Key, ChevronRight,
  HelpCircle
} from 'lucide-react';
import { PlatformId, AppUser } from '../../types';
import { BrandIcon } from '../common/BrandIcon';

interface WhatsAppWebPortalProps {
  instanceId: 'whatsapp_1' | 'whatsapp_2';
  instanceName?: string;
  onOpenUnifiedChat?: () => void;
  currentUser?: AppUser;
  onSyncSuccess?: (phoneNumber: string) => void;
  isDisconnected?: boolean;
}

export const WhatsAppWebPortal: React.FC<WhatsAppWebPortalProps> = ({
  instanceId,
  instanceName = instanceId === 'whatsapp_1' ? 'WhatsApp #1' : 'WhatsApp #2',
  onOpenUnifiedChat,
  currentUser,
  onSyncSuccess,
  isDisconnected = true
}) => {
  const [activeTab, setActiveTab] = useState<'qr' | 'phone'>('qr');
  const [phoneNumber, setPhoneNumber] = useState(
    instanceId === 'whatsapp_1' ? '+62 852-5067-4441' : '+62 813-8494-6846'
  );
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
  const [countdown, setCountdown] = useState(25);
  const [copiedCode, setCopiedCode] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);

  // Refresh QR code countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          return 25;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleGeneratePairingCode = () => {
    if (!phoneNumber.trim()) return;
    setIsGeneratingCode(true);
    setTimeout(() => {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let part1 = '';
      let part2 = '';
      for (let i = 0; i < 4; i++) {
        part1 += chars.charAt(Math.floor(Math.random() * chars.length));
        part2 += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      setPairingCode(`${part1}-${part2}`);
      setIsGeneratingCode(false);
    }, 800);
  };

  const handleCopyPairingCode = () => {
    if (!pairingCode) return;
    navigator.clipboard.writeText(pairingCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSimulateScanSuccess = () => {
    if (onSyncSuccess) {
      onSyncSuccess(phoneNumber);
    }
    if (onOpenUnifiedChat) {
      onOpenUnifiedChat();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f0efe9] dark:bg-[#111b21] text-slate-900 dark:text-slate-100 select-none overflow-y-auto font-sans transition-colors">
      
      {/* Top Green Brand Bar (Matches Official WhatsApp Web Header) */}
      <div className="bg-[#f0efe9] dark:bg-[#111b21] px-6 sm:px-12 pt-6 pb-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[#00a884] flex items-center justify-center text-white shadow-md">
            <BrandIcon name="whatsapp" size={22} />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#00a884] text-xl tracking-tight">WhatsApp</span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              {instanceName}
            </span>
          </div>
        </div>

        {/* Status / Quick Action */}
        <div className="flex items-center gap-3">
          {onOpenUnifiedChat && !isDisconnected && (
            <button
              onClick={onOpenUnifiedChat}
              className="px-3.5 py-1.5 rounded-full bg-[#00a884] hover:bg-[#02906f] text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <MessageSquare size={14} />
              <span>Buka Chat</span>
            </button>
          )}
          <a
            href="https://web.whatsapp.com"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-[#00a884] flex items-center gap-1"
          >
            <span>web.whatsapp.com</span>
            <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-10 max-w-4xl mx-auto w-full space-y-6">
        
        {/* Card 1: Download WhatsApp for Windows (Exact match to uploaded Image 2) */}
        <div className="w-full bg-white dark:bg-[#202c33] border border-slate-200 dark:border-[#2a3942] rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800/30 flex items-center justify-center text-[#00a884] shrink-0">
              <Laptop size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                Download WhatsApp for Windows
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#8696a0] mt-0.5">
                Get extra features like voice and video calling, screen sharing and more.
              </p>
            </div>
          </div>

          <a
            href="https://www.whatsapp.com/download"
            target="_blank"
            rel="noreferrer"
            className="px-5 py-2.5 rounded-full bg-[#00a884] hover:bg-[#02906f] text-slate-950 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer shrink-0 shadow-sm"
          >
            <span>Download</span>
            <Download size={14} />
          </a>
        </div>

        {/* Card 2: Scan to Log In (Exact match to uploaded Image 2) */}
        <div className="w-full bg-white dark:bg-[#222e35] border border-slate-200 dark:border-[#2a3942] rounded-3xl p-6 sm:p-10 shadow-md">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            
            {/* Left Steps Column */}
            <div className="md:col-span-7 space-y-6">
              
              <div>
                <h2 className="text-2xl sm:text-3xl font-normal text-slate-900 dark:text-[#e9edef] tracking-tight">
                  Scan to log in
                </h2>
                {isDisconnected && (
                  <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-1.5 flex items-center gap-1.5">
                    <AlertCircle size={13} className="shrink-0" />
                    <span>Sesi sebelumnya terputus. Silakan scan barcode baru di bawah ini untuk menghubungkan kembali.</span>
                  </p>
                )}
              </div>

              {activeTab === 'qr' ? (
                <div className="space-y-4">
                  {/* Step 1 */}
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full border border-slate-400 dark:border-slate-500 flex items-center justify-center text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0 mt-0.5">
                      1
                    </div>
                    <p className="text-sm text-slate-700 dark:text-[#d1d7db] leading-snug">
                      Scan the QR code with your phone's camera
                    </p>
                  </div>

                  {/* Step 2 */}
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full border border-slate-400 dark:border-slate-500 flex items-center justify-center text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0 mt-0.5">
                      2
                    </div>
                    <p className="text-sm text-slate-700 dark:text-[#d1d7db] flex items-center flex-wrap gap-1.5 leading-snug">
                      <span>Tap the link to open</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00a884] text-slate-950 font-bold text-xs shadow-sm">
                        <BrandIcon name="whatsapp" size={12} />
                        <span>WhatsApp</span>
                      </span>
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full border border-slate-400 dark:border-slate-500 flex items-center justify-center text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0 mt-0.5">
                      3
                    </div>
                    <p className="text-sm text-slate-700 dark:text-[#d1d7db] leading-snug">
                      Scan the QR code again to link to your account
                    </p>
                  </div>
                </div>
              ) : (
                /* Phone Number Pairing Form */
                <div className="space-y-4 pt-1">
                  <div>
                    <label className="text-xs font-bold text-slate-600 dark:text-[#8696a0] block mb-1.5">
                      Nomor Telepon WhatsApp Terdaftar:
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="+62 852-xxxx-xxxx"
                        className="flex-1 bg-slate-50 dark:bg-[#111b21] border border-slate-300 dark:border-[#2a3942] rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-[#00a884]"
                      />
                      <button
                        onClick={handleGeneratePairingCode}
                        disabled={isGeneratingCode}
                        className="px-4 py-2.5 rounded-xl bg-[#00a884] hover:bg-[#02906f] text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {isGeneratingCode ? <RefreshCw size={14} className="animate-spin" /> : <Key size={14} />}
                        <span>Dapatkan Kode</span>
                      </button>
                    </div>
                  </div>

                  {pairingCode && (
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#111b21] border border-[#00a884]/40 space-y-2">
                      <p className="text-[11px] text-slate-600 dark:text-[#8696a0]">
                        Masukkan kode ini di WhatsApp ponsel Anda (Pengaturan &gt; Perangkat Tertaut &gt; Tautkan dengan nomor telepon):
                      </p>
                      <div className="flex items-center justify-between bg-white dark:bg-[#202c33] p-3 rounded-xl border border-slate-200 dark:border-[#2a3942]">
                        <span className="font-mono text-xl font-extrabold text-[#00a884] tracking-widest">
                          {pairingCode}
                        </span>
                        <button
                          onClick={handleCopyPairingCode}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#2a3942] text-xs text-slate-800 dark:text-white flex items-center gap-1.5 cursor-pointer"
                        >
                          {copiedCode ? <Check size={14} className="text-[#00a884]" /> : <Copy size={14} />}
                          <span>{copiedCode ? 'Disalin' : 'Salin'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Secondary Links (Matches Screenshot 2) */}
              <div className="pt-3 space-y-3">
                <a
                  href="https://faq.whatsapp.com/web"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-slate-800 dark:text-[#e9edef] hover:underline flex items-center gap-1"
                >
                  <span>Need help?</span>
                  <ExternalLink size={12} />
                </a>

                <div>
                  <button
                    type="button"
                    onClick={() => setActiveTab(activeTab === 'qr' ? 'phone' : 'qr')}
                    className="text-[#00a884] hover:underline font-semibold text-sm flex items-center gap-1 cursor-pointer"
                  >
                    <span>{activeTab === 'qr' ? 'Log in with phone number >' : 'Log in with QR code >'}</span>
                  </button>
                </div>
              </div>

            </div>

            {/* Right QR Code Column (Matches Screenshot 2) */}
            <div className="md:col-span-5 flex flex-col items-center justify-center">
              
              <div className="relative p-4 bg-white rounded-2xl shadow-xl border border-slate-200 flex flex-col items-center">
                
                {/* Visual WhatsApp QR with centered logo */}
                <div className="relative w-56 h-56 bg-white flex items-center justify-center p-2">
                  <svg viewBox="0 0 100 100" className="w-full h-full text-slate-950 fill-current">
                    {/* Position Markers */}
                    <path d="M0,0 h30 v30 h-30 z M5,5 v20 h20 v-20 z M10,10 h10 v10 h-10 z" />
                    <path d="M70,0 h30 v30 h-30 z M75,5 v20 h20 v-20 z M80,10 h10 v10 h-10 z" />
                    <path d="M0,70 h30 v30 h-30 z M5,75 v20 h20 v-20 z M10,80 h10 v10 h-10 z" />
                    
                    {/* Alignment Pattern */}
                    <path d="M68,68 h14 v14 h-14 z M70,70 v10 h10 v-10 z M73,73 h4 v4 h-4 z" />
                    
                    {/* Data modules */}
                    <rect x="35" y="5" width="5" height="5" />
                    <rect x="45" y="5" width="10" height="5" />
                    <rect x="60" y="5" width="5" height="5" />
                    <rect x="35" y="15" width="10" height="5" />
                    <rect x="50" y="15" width="5" height="5" />
                    <rect x="60" y="15" width="5" height="5" />
                    <rect x="35" y="25" width="5" height="5" />
                    <rect x="45" y="25" width="15" height="5" />
                    
                    <rect x="5" y="35" width="10" height="5" />
                    <rect x="20" y="35" width="5" height="5" />
                    <rect x="30" y="35" width="15" height="5" />
                    <rect x="50" y="35" width="10" height="5" />
                    <rect x="65" y="35" width="10" height="5" />
                    <rect x="80" y="35" width="15" height="5" />

                    <rect x="5" y="45" width="5" height="5" />
                    <rect x="15" y="45" width="10" height="5" />
                    <rect x="80" y="45" width="5" height="5" />
                    <rect x="90" y="45" width="5" height="5" />

                    <rect x="5" y="55" width="15" height="5" />
                    <rect x="25" y="55" width="5" height="5" />
                    <rect x="70" y="55" width="10" height="5" />
                    <rect x="85" y="55" width="10" height="5" />

                    <rect x="35" y="70" width="10" height="5" />
                    <rect x="50" y="70" width="5" height="5" />
                    <rect x="60" y="70" width="10" height="5" />

                    <rect x="35" y="80" width="5" height="5" />
                    <rect x="45" y="80" width="15" height="5" />

                    <rect x="35" y="90" width="15" height="5" />
                    <rect x="55" y="90" width="10" height="5" />
                  </svg>

                  {/* Centered WhatsApp Emblem */}
                  <div className="absolute inset-0 m-auto w-12 h-12 rounded-2xl bg-[#00a884] p-2 shadow-lg border-2 border-white flex items-center justify-center text-white">
                    <BrandIcon name="whatsapp" size={26} />
                  </div>
                </div>

                {/* Live Countdown & Scan Action Button */}
                <div className="mt-3 flex flex-col items-center gap-2 w-full">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                    <RefreshCw size={11} className="text-[#00a884] animate-spin" />
                    <span>Kode diperbarui: <strong className="text-[#00a884] font-mono">{countdown}s</strong></span>
                  </div>

                  {/* Interactive Button to Re-login / Connect session */}
                  <button
                    type="button"
                    onClick={handleSimulateScanSuccess}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#00a884] hover:bg-[#02906f] text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                    id="btn-scan-whatsapp-qr"
                  >
                    <CheckCircle2 size={15} />
                    <span>Simulasikan Scan &amp; Login Ulang</span>
                  </button>
                </div>
              </div>

              {/* Stay signed in checkbox */}
              <label className="mt-4 flex items-center gap-2 text-xs text-slate-600 dark:text-[#8696a0] cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors">
                <input 
                  type="checkbox" 
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  className="rounded border-slate-300 dark:border-[#2a3942] text-[#00a884] focus:ring-0" 
                />
                <span>Stay signed in on this browser</span>
              </label>

            </div>

          </div>

        </div>

        {/* Footer (Matches Screenshot 2) */}
        <div className="w-full text-center space-y-3 pt-2 text-xs text-slate-500 dark:text-[#8696a0]">
          <div>
            <span>Don't have a WhatsApp account? </span>
            <a 
              href="https://www.whatsapp.com" 
              target="_blank" 
              rel="noreferrer"
              className="text-slate-800 dark:text-[#e9edef] font-semibold hover:underline inline-flex items-center gap-0.5"
            >
              <span>Get started</span>
              <ExternalLink size={11} />
            </a>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-600 dark:text-[#8696a0]">
            <Lock size={12} className="text-[#00a884]" />
            <span>Your personal messages are end-to-end encrypted</span>
          </div>

          <div className="text-[11px] text-slate-400 dark:text-slate-600">
            <span>Terms &amp; Privacy Policy</span>
          </div>
        </div>

      </div>

    </div>
  );
};
