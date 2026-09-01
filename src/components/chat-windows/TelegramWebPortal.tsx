import React, { useState, useEffect } from 'react';
import { 
  QrCode, RefreshCw, Send, ExternalLink, ShieldCheck, 
  CheckCircle2, Key, MessageSquare, Lock, Smartphone, ArrowRight,
  Moon, Sun, AlertCircle, Fingerprint
} from 'lucide-react';
import { AppUser } from '../../types';
import { BrandIcon } from '../common/BrandIcon';

interface TelegramWebPortalProps {
  onOpenUnifiedChat?: () => void;
  currentUser?: AppUser;
  onSyncSuccess?: (phone: string) => void;
  isDisconnected?: boolean;
}

export const TelegramWebPortal: React.FC<TelegramWebPortalProps> = ({
  onOpenUnifiedChat,
  currentUser,
  onSyncSuccess,
  isDisconnected = true
}) => {
  const [activeTab, setActiveTab] = useState<'qr' | 'phone' | 'passkey'>('qr');
  const [phoneNumber, setPhoneNumber] = useState('+62 852-5067-4441');
  const [countdown, setCountdown] = useState(30);
  const [isVerifying, setIsVerifying] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isDarkPattern, setIsDarkPattern] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 30 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) return;
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setStatusMessage(`Kode konfirmasi Telegram dikirim ke ${phoneNumber}!`);
      if (onSyncSuccess) onSyncSuccess(phoneNumber);
      if (onOpenUnifiedChat) onOpenUnifiedChat();
    }, 1000);
  };

  const handleSimulateScanSuccess = () => {
    if (onSyncSuccess) onSyncSuccess(phoneNumber);
    if (onOpenUnifiedChat) onOpenUnifiedChat();
  };

  const handleOpenExternalTelegram = () => {
    window.open('https://web.telegram.org/a/', '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0f141c] text-slate-100 select-none overflow-y-auto font-sans relative">
      
      {/* Telegram Patterned Doodle Background (Matches Screenshot 4) */}
      <div 
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(#6c5ce7 1px, transparent 1px), radial-gradient(#2aabee 1px, transparent 1px)`,
          backgroundSize: '32px 32px',
          backgroundPosition: '0 0, 16px 16px'
        }}
      />

      {/* Top Header with Dark Moon Toggle & Web link (Matches Screenshot 4) */}
      <div className="px-6 py-4 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#2aabee] flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <Send size={15} className="-ml-0.5" />
          </div>
          <span className="font-bold text-sm text-white flex items-center gap-2">
            <span>Telegram Web</span>
            <span className="text-[10px] bg-[#2aabee]/20 text-[#2aabee] px-2 py-0.5 rounded-full border border-[#2aabee]/30 font-mono">
              Official Gateway
            </span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {onOpenUnifiedChat && !isDisconnected && (
            <button
              onClick={onOpenUnifiedChat}
              className="px-3.5 py-1.5 rounded-xl bg-[#2aabee] hover:bg-[#229ed9] text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
            >
              <MessageSquare size={14} />
              <span>Buka Obrolan</span>
            </button>
          )}

          {/* Moon Toggle Theme Icon (Matches Screenshot 4) */}
          <button
            onClick={() => setIsDarkPattern(!isDarkPattern)}
            className="w-9 h-9 rounded-full bg-[#18222d] border border-[#2b394a] hover:bg-[#233140] text-purple-300 flex items-center justify-center transition-colors cursor-pointer shadow-md"
            title="Toggle theme appearance"
          >
            <Moon size={16} />
          </button>
        </div>
      </div>

      {/* Center Floating Card (Exact Pixel Reproduction of Screenshot 4) */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 z-10">
        <div className="w-full max-w-sm sm:max-w-md bg-[#18222d] border border-[#263445] rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center text-center animate-in fade-in zoom-in-95">
          
          {/* Disconnected Warning Banner if applicable */}
          {isDisconnected && (
            <div className="w-full mb-4 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] flex items-center justify-center gap-1.5">
              <AlertCircle size={14} className="shrink-0" />
              <span>Sesi Telegram terputus. Scan barcode baru di bawah:</span>
            </div>
          )}

          {activeTab === 'qr' && (
            <>
              {/* QR Code Container with Centered Telegram Logo (Matches Screenshot 4) */}
              <div className="relative p-4 bg-white rounded-3xl shadow-2xl mb-6">
                <div className="relative w-52 h-52 bg-white flex items-center justify-center p-1">
                  <svg viewBox="0 0 100 100" className="w-full h-full text-slate-950 fill-current">
                    <path d="M0,0 h30 v30 h-30 z M5,5 v20 h20 v-20 z M10,10 h10 v10 h-10 z" />
                    <path d="M70,0 h30 v30 h-30 z M75,5 v20 h20 v-20 z M80,10 h10 v10 h-10 z" />
                    <path d="M0,70 h30 v30 h-30 z M5,75 v20 h20 v-20 z M10,80 h10 v10 h-10 z" />
                    <rect x="35" y="5" width="10" height="5" />
                    <rect x="50" y="5" width="5" height="5" />
                    <rect x="60" y="5" width="5" height="5" />
                    <rect x="35" y="15" width="5" height="5" />
                    <rect x="45" y="15" width="15" height="5" />
                    <rect x="35" y="25" width="10" height="5" />
                    <rect x="50" y="25" width="15" height="5" />
                    <rect x="5" y="35" width="15" height="5" />
                    <rect x="25" y="35" width="10" height="5" />
                    <rect x="45" y="35" width="20" height="5" />
                    <rect x="75" y="35" width="20" height="5" />
                    <rect x="5" y="45" width="10" height="5" />
                    <rect x="20" y="45" width="15" height="5" />
                    <rect x="75" y="45" width="20" height="5" />
                    <rect x="5" y="55" width="5" height="5" />
                    <rect x="15" y="55" width="15" height="5" />
                    <rect x="75" y="55" width="20" height="5" />
                    <rect x="35" y="70" width="15" height="5" />
                    <rect x="55" y="70" width="10" height="5" />
                    <rect x="70" y="70" width="25" height="5" />
                    <rect x="35" y="80" width="5" height="5" />
                    <rect x="45" y="80" width="20" height="5" />
                    <rect x="70" y="80" width="15" height="5" />
                    <rect x="35" y="90" width="20" height="5" />
                    <rect x="60" y="90" width="15" height="5" />
                    <rect x="80" y="90" width="15" height="5" />
                  </svg>

                  {/* Centered Telegram Paper Plane in Purple/Blue Circle (Exact match to Screenshot 4) */}
                  <div className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-[#8774e1] p-2 shadow-xl border-2 border-white flex items-center justify-center text-white">
                    <Send size={22} className="-ml-0.5" />
                  </div>
                </div>

                <div className="mt-2.5 flex flex-col items-center gap-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-medium">
                    <RefreshCw size={11} className="text-[#8774e1] animate-spin" />
                    <span>Refresh: <strong className="text-[#8774e1]">{countdown}s</strong></span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSimulateScanSuccess}
                    className="w-full py-2 px-3 rounded-xl bg-[#8774e1] hover:bg-[#7763d4] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                    id="btn-scan-telegram-qr"
                  >
                    <CheckCircle2 size={14} />
                    <span>Simulasikan Scan &amp; Login Ulang</span>
                  </button>
                </div>
              </div>

              {/* Title & Subtitle (Matches Screenshot 4) */}
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-1">
                Log in by QR Code
              </h2>
              <p className="text-xs sm:text-sm text-[#708499] mb-6">
                Scan with Telegram app on your phone
              </p>

              {/* Steps (Matches Screenshot 4) */}
              <div className="w-full space-y-3.5 text-left mb-6 text-xs sm:text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#243343] text-[#8774e1] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </div>
                  <p className="text-slate-200 leading-snug">
                    Open Telegram on your phone
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#243343] text-[#8774e1] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </div>
                  <p className="text-slate-200 leading-snug">
                    Go to <strong className="text-white">Settings</strong> &gt; <strong className="text-white">Devices</strong> &gt; <strong className="text-white">Add Device</strong>
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#243343] text-[#8774e1] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </div>
                  <p className="text-slate-200 leading-snug">
                    Point your phone at this screen to confirm login
                  </p>
                </div>
              </div>

              {/* Bottom Action Links (Matches Screenshot 4) */}
              <div className="w-full space-y-2.5 pt-2 border-t border-[#263445]">
                <button
                  type="button"
                  onClick={() => setActiveTab('phone')}
                  className="w-full text-center text-xs font-bold text-[#8774e1] hover:text-[#a090ef] uppercase tracking-wider py-1.5 transition-colors cursor-pointer"
                >
                  LOG IN BY PHONE NUMBER &gt;
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('passkey')}
                  className="w-full text-center text-xs font-bold text-[#8774e1] hover:text-[#a090ef] uppercase tracking-wider py-1.5 transition-colors cursor-pointer"
                >
                  LOG IN BY PASSKEY &gt;
                </button>
              </div>
            </>
          )}

          {/* Alternative: Phone Number Login */}
          {activeTab === 'phone' && (
            <div className="w-full space-y-5 text-left animate-in fade-in">
              <div className="text-center mb-4">
                <div className="w-12 h-12 rounded-full bg-[#8774e1]/20 border border-[#8774e1]/40 mx-auto flex items-center justify-center text-[#8774e1] mb-2">
                  <Smartphone size={22} />
                </div>
                <h3 className="text-lg font-bold text-white">Masuk dengan Nomor HP</h3>
                <p className="text-xs text-[#708499]">Telegram akan mengirim kode login ke akun Anda</p>
              </div>

              <form onSubmit={handlePhoneSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#708499] block mb-1.5">
                    Nomor Ponsel (Kode Negara +62):
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+62 852-xxxx-xxxx"
                    className="w-full bg-[#0f141c] border border-[#2b394a] rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#8774e1]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isVerifying}
                  className="w-full py-2.5 rounded-xl bg-[#8774e1] hover:bg-[#7763d4] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50"
                >
                  {isVerifying ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                  <span>Lanjut &amp; Kirim Kode</span>
                </button>
              </form>

              {statusMessage && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 text-center">
                  {statusMessage}
                </div>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('qr')}
                className="w-full text-center text-xs font-bold text-[#8774e1] hover:underline pt-2 cursor-pointer"
              >
                &lt; KEMBALI KE SCAN QR CODE
              </button>
            </div>
          )}

          {/* Alternative: Passkey Login */}
          {activeTab === 'passkey' && (
            <div className="w-full space-y-5 text-center animate-in fade-in py-4">
              <div className="w-14 h-14 rounded-full bg-[#8774e1]/20 border border-[#8774e1]/40 mx-auto flex items-center justify-center text-[#8774e1]">
                <Fingerprint size={28} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Login via FIDO2 Passkey</h3>
                <p className="text-xs text-[#708499] mt-1 max-w-xs mx-auto">
                  Gunakan sensor biometrik atau security key hardware untuk login instan.
                </p>
              </div>

              <button
                type="button"
                onClick={handleSimulateScanSuccess}
                className="w-full py-2.5 rounded-xl bg-[#8774e1] hover:bg-[#7763d4] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <Fingerprint size={16} />
                <span>Otentikasi Passkey Sekarang</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('qr')}
                className="w-full text-center text-xs font-bold text-[#8774e1] hover:underline pt-2 cursor-pointer"
              >
                &lt; KEMBALI KE SCAN QR CODE
              </button>
            </div>
          )}

        </div>
      </div>

    </div>
  );
};
