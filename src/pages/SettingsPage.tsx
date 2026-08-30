import React, { useState, useEffect } from 'react';
import { 
  Settings, User, Bell, Sparkles, Shield, 
  Database, Download, Trash2, Check, Save,
  Layers, HardDrive, RefreshCw, QrCode, Smartphone,
  Phone, MessageCircle, Send, CheckCircle2, Copy,
  ExternalLink, Key, Lock, AlertCircle, Wifi, WifiOff,
  ArrowRight, ShieldCheck, HelpCircle, Sun, Moon, Languages
} from 'lucide-react';
import { IntegrationAccount, PlatformId } from '../types';
import { Language, TRANSLATIONS } from '../utils/i18n';
import { downloadFileBlob } from '../utils/downloadHelper';

interface SettingsPageProps {
  integrations?: IntegrationAccount[];
  onUpdateIntegrationDetails?: (id: PlatformId, details: any) => void;
  onToggleConnection?: (id: PlatformId) => void;
  theme?: 'dark' | 'light' | 'system';
  onToggleTheme?: (theme: 'dark' | 'light' | 'system') => void;
  language?: Language;
  onToggleLanguage?: (lang: Language) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  integrations = [],
  onUpdateIntegrationDetails,
  onToggleConnection,
  theme = 'dark',
  onToggleTheme = (_theme: 'dark' | 'light' | 'system') => {},
  language = 'id',
  onToggleLanguage = (_lang: Language) => {}
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.id;

  // General Workspace Settings
  const [workspaceName, setWorkspaceName] = useState('MultiChat Pro Workspace');
  const [timezone, setTimezone] = useState('Asia/Makassar (WITA)');
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(true);
  const [aiDraftModel, setAiDraftModel] = useState('gemini-3.7-flash');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Channel Connection Settings (WhatsApp 1, WhatsApp 2, Telegram)
  const [selectedChannel, setSelectedChannel] = useState<'whatsapp_1' | 'whatsapp_2' | 'telegram'>('whatsapp_1');
  const [pairingMethod, setPairingMethod] = useState<'barcode' | 'phone'>('barcode');
  
  // Phone Pairing States
  const [countryCode, setCountryCode] = useState('+62');
  const [phoneNumberInput, setPhoneNumberInput] = useState('85250674441');
  const [generatedPairingCode, setGeneratedPairingCode] = useState<string | null>(null);
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [telegramBotToken, setTelegramBotToken] = useState('6891023841:AAHq_7xK-Oqwe8321490184_DkQ');

  // Barcode / QR States
  const [qrCountdown, setQrCountdown] = useState(45);
  const [isScanning, setIsScanning] = useState(false);
  const [qrKey, setQrKey] = useState(1);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  // Get current integration account info
  const currentIntegration = integrations.find(i => i.id === selectedChannel);
  const isConnected = currentIntegration ? currentIntegration.status === 'connected' : true;

  // Sync phone input default when switching channels
  useEffect(() => {
    const activeInt = integrations.find(i => i.id === selectedChannel);
    if (activeInt && activeInt.details?.identifier) {
      const digits = activeInt.details.identifier.replace(/[^0-9]/g, '');
      if (digits.startsWith('62')) {
        setPhoneNumberInput(digits.substring(2));
      } else {
        setPhoneNumberInput(digits);
      }
    } else {
      if (selectedChannel === 'whatsapp_1') {
        setPhoneNumberInput('85250674441');
      } else if (selectedChannel === 'whatsapp_2') {
        setPhoneNumberInput('81384946846');
      } else if (selectedChannel === 'telegram') {
        setPhoneNumberInput('85250674441');
      }
    }
    setGeneratedPairingCode(null);
    setOtpInput('');
  }, [selectedChannel, integrations]);

  // QR Countdown Timer
  useEffect(() => {
    let timer: any;
    if (pairingMethod === 'barcode') {
      setQrCountdown(45);
      timer = setInterval(() => {
        setQrCountdown(prev => {
          if (prev <= 1) {
            setQrKey(k => k + 1);
            return 45;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [pairingMethod, selectedChannel, qrKey]);

  const handleRefreshQR = () => {
    setQrKey(prev => prev + 1);
    setQrCountdown(45);
    triggerToast('Barcode QR telah diperbarui');
  };

  const handleSimulateQRScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      if (onUpdateIntegrationDetails) {
        onUpdateIntegrationDetails(selectedChannel, {
          lastActive: 'Just now',
          authMethod: 'QR_Barcode',
          isMaskedSecret: true
        });
      }
      triggerToast(`Barcode berhasil dipindai! ${selectedChannel.toUpperCase()} terhubung.`);
    }, 1200);
  };

  const handleGeneratePairingCode = () => {
    if (!phoneNumberInput || phoneNumberInput.trim().length < 7) {
      triggerToast('Mohon masukkan nomor HP yang valid');
      return;
    }
    setIsGeneratingCode(true);
    setTimeout(() => {
      setIsGeneratingCode(false);
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let part1 = '';
      let part2 = '';
      for (let i = 0; i < 4; i++) {
        part1 += chars.charAt(Math.floor(Math.random() * chars.length));
        part2 += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      const code = `${part1}-${part2}`;
      setGeneratedPairingCode(code);
      
      const fullPhone = `${countryCode} ${phoneNumberInput}`;
      if (onUpdateIntegrationDetails) {
        onUpdateIntegrationDetails(selectedChannel, {
          identifier: fullPhone,
          lastActive: 'Just now',
          authMethod: 'PhoneNumber_Pairing'
        });
      }
      triggerToast(`Kode pairing 8 digit berhasil dibuat untuk ${fullPhone}`);
    }, 800);
  };

  const handleVerifyOTP = () => {
    if (!otpInput || otpInput.trim().length < 4) {
      triggerToast('Masukkan kode OTP valid (min. 4 angka)');
      return;
    }
    triggerToast(`Verifikasi OTP (${otpInput}) berhasil disetujui.`);
    setOtpInput('');
  };

  const handleCopyPairingCode = () => {
    if (generatedPairingCode) {
      navigator.clipboard.writeText(generatedPairingCode);
      setCodeCopied(true);
      triggerToast('Kode pairing disalin ke clipboard');
      setTimeout(() => setCodeCopied(false), 2000);
    }
  };

  const handleSaveWorkspaceSettings = (e: React.FormEvent) => {
    e.preventDefault();
    triggerToast('Pengaturan workspace berhasil disimpan.');
  };

  const handleExportAllData = () => {
    const backupData = {
      app: 'MultiChat Pro',
      version: '2.4.0',
      exportedAt: new Date().toISOString(),
      workspace: {
        name: workspaceName,
        timezone,
        aiDefaultModel: aiDraftModel
      },
      copyright: 'app.creator.id@gmail.com'
    };
    downloadFileBlob(`MultiChat_Backup_${Date.now()}.json`, 'application/json', JSON.stringify(backupData, null, 2));
    triggerToast('Data cadangan sistem berhasil diekspor.');
  };

  return (
    <div className="w-full h-full overflow-y-auto p-4 sm:p-6 md:p-8" id="settings-page-container">
      <div className="max-w-5xl mx-auto space-y-8 pb-32">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white font-bold px-5 py-2.5 rounded-2xl text-xs shadow-2xl flex items-center gap-2.5 animate-in fade-in slide-in-from-top-3 border border-blue-400/30">
          <Sparkles size={16} className="text-amber-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-2">
          <Settings size={14} />
          {t.settings}
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
          Settings & Preferences
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Konfigurasi tampilan (Light / Dark), bahasa (ID / EN), saluran WhatsApp / Telegram via Barcode QR / No. HP, serta preferensi model AI.
        </p>
      </div>

      {/* SECTION: TEMA & BAHASA (APPEARANCE & LANGUAGE) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Sun size={18} className="text-amber-400" />
          <span>{t.appearance} & {t.language}</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          
          {/* Theme Selector */}
          <div className="space-y-2">
            <label className="block text-slate-300 font-bold text-xs uppercase tracking-wider">
              {t.theme}
            </label>
            <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  onToggleTheme('dark');
                  triggerToast('Tema gelap (Dark Mode) diaktifkan');
                }}
                className={`py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  theme === 'dark' 
                    ? 'bg-slate-800 text-white shadow-md border border-slate-700' 
                    : 'text-slate-400 hover:text-white'
                }`}
                id="btn-settings-theme-dark"
              >
                <Moon size={14} />
                <span>{t.dark}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onToggleTheme('light');
                  triggerToast('Tema terang (Light Mode) diaktifkan');
                }}
                className={`py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  theme === 'light' 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' 
                    : 'text-slate-400 hover:text-white'
                }`}
                id="btn-settings-theme-light"
              >
                <Sun size={14} />
                <span>{t.light}</span>
              </button>
            </div>
          </div>

          {/* Language Selector */}
          <div className="space-y-2">
            <label className="block text-slate-300 font-bold text-xs uppercase tracking-wider">
              {t.language}
            </label>
            <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  onToggleLanguage('id');
                  triggerToast('Bahasa diubah ke Bahasa Indonesia');
                }}
                className={`py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  language === 'id' 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' 
                    : 'text-slate-400 hover:text-white'
                }`}
                id="btn-settings-lang-id"
              >
                <span>🇮🇩</span>
                <span>Bahasa Indonesia</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onToggleLanguage('en');
                  triggerToast('Language changed to English');
                }}
                className={`py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  language === 'en' 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' 
                    : 'text-slate-400 hover:text-white'
                }`}
                id="btn-settings-lang-en"
              >
                <span>🇬🇧</span>
                <span>English</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* SECTION 1: CHANNEL PAIRING & AUTHENTICATION (WHATSAPP & TELEGRAM) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 md:p-8 space-y-6 shadow-xl relative" id="channel-pairing-section">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <Smartphone size={18} />
              </div>
              <h2 className="text-base font-bold text-white">
                Penyettingan Koneksi WhatsApp & Telegram
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Pilih metode penyambungan akun menggunakan <strong className="text-slate-200">Barcode / QR Code</strong> atau <strong className="text-slate-200">Input No. HP (Kode Pairing / OTP)</strong>.
            </p>
          </div>

          {/* Channel Selector Tabs */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-2xl border border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setSelectedChannel('whatsapp_1')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedChannel === 'whatsapp_1'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MessageCircle size={14} />
              <span>WhatsApp #1</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedChannel('whatsapp_2')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedChannel === 'whatsapp_2'
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MessageCircle size={14} />
              <span>WhatsApp #2</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedChannel('telegram')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedChannel === 'telegram'
                  ? 'bg-sky-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Send size={14} />
              <span>Telegram</span>
            </button>
          </div>
        </div>

        {/* Pairing Method Switcher */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setPairingMethod('barcode')}
            className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 cursor-pointer ${
              pairingMethod === 'barcode'
                ? 'border-blue-500/60 bg-blue-600/10 text-white ring-1 ring-blue-500/50'
                : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:bg-slate-950 hover:border-slate-700'
            }`}
          >
            <div className={`p-2.5 rounded-xl ${pairingMethod === 'barcode' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
              <QrCode size={20} />
            </div>
            <div>
              <p className="font-bold text-xs text-white">Metode 1: Barcode QR Scan</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Scan kode QR menggunakan kamera WhatsApp &gt; Perangkat Tertaut.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPairingMethod('phone')}
            className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 cursor-pointer ${
              pairingMethod === 'phone'
                ? 'border-emerald-500/60 bg-emerald-600/10 text-white ring-1 ring-emerald-500/50'
                : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:bg-slate-950 hover:border-slate-700'
            }`}
          >
            <div className={`p-2.5 rounded-xl ${pairingMethod === 'phone' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
              <Smartphone size={20} />
            </div>
            <div>
              <p className="font-bold text-xs text-white">Metode 2: Input No. HP & Kode Pairing</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Tautkan dengan nomor telepon untuk menerima 8 digit kode pairing instan.
              </p>
            </div>
          </button>
        </div>

        {/* Pairing Interactive Panels */}
        <div className="pt-2">
          {pairingMethod === 'barcode' ? (
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-3 max-w-md">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold">
                  <RefreshCw size={12} className="animate-spin" />
                  <span>QR Code Live Refresh ({qrCountdown}s)</span>
                </div>
                <h3 className="text-sm font-bold text-white">
                  Pindai Barcode QR untuk Menyambungkan {selectedChannel.toUpperCase()}
                </h3>
                <ol className="text-xs text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                  <li>Buka aplikasi WhatsApp / Telegram pada smartphone Anda.</li>
                  <li>Masuk ke menu <strong className="text-white">Pengaturan &gt; Perangkat Tertaut</strong>.</li>
                  <li>Arahkan kamera ponsel Anda ke kode barcode di samping.</li>
                </ol>
                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRefreshQR}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RefreshCw size={12} />
                    <span>Segarkan QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSimulateQRScan}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <CheckCircle2 size={12} />
                    <span>{isScanning ? 'Memverifikasi...' : 'Simulasi Berhasil Scan'}</span>
                  </button>
                </div>
              </div>

              {/* QR Mock Display */}
              <div className="p-4 bg-white rounded-2xl shadow-xl flex flex-col items-center justify-center shrink-0">
                <div className="w-44 h-44 bg-slate-950 rounded-xl p-2 flex flex-col items-center justify-center relative overflow-hidden">
                  <QrCode size={130} className="text-white" />
                  <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 via-transparent to-blue-500/10 pointer-events-none" />
                </div>
                <span className="text-[10px] font-mono text-slate-600 font-bold mt-2">
                  ID: {selectedChannel.toUpperCase()}-AUTH-{qrKey}
                </span>
              </div>
            </div>
          ) : (
            /* Phone Number Pairing */
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <label className="block text-xs font-bold text-white uppercase tracking-wider">
                    Nomor Handphone Terdaftar ({selectedChannel.toUpperCase()})
                  </label>
                  <div className="flex items-center gap-2">
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono"
                    >
                      <option value="+62">+62 (Indonesia)</option>
                      <option value="+60">+60 (Malaysia)</option>
                      <option value="+65">+65 (Singapore)</option>
                      <option value="+1">+1 (USA)</option>
                    </select>
                    <input
                      type="tel"
                      value={phoneNumberInput}
                      onChange={(e) => setPhoneNumberInput(e.target.value)}
                      placeholder="85250674441"
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleGeneratePairingCode}
                    disabled={isGeneratingCode}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-600/20"
                  >
                    {isGeneratingCode ? <RefreshCw size={14} className="animate-spin" /> : <Smartphone size={14} />}
                    <span>Dapatkan Kode Pairing 8-Digit</span>
                  </button>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Lock size={14} className="text-emerald-400" />
                      Kode Pairing Perangkat
                    </span>
                    {generatedPairingCode ? (
                      <div className="mt-3 p-3 bg-slate-950 border-2 border-emerald-500/40 rounded-xl text-center space-y-2">
                        <span className="text-[10px] text-slate-400 block">Ketikkan kode ini pada WhatsApp ponsel Anda:</span>
                        <div className="text-2xl font-black font-mono tracking-widest text-emerald-400 select-all">
                          {generatedPairingCode}
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyPairingCode}
                          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[10px] font-semibold cursor-pointer"
                        >
                          {codeCopied ? 'Tersalin!' : 'Salin Kode'}
                        </button>
                      </div>
                    ) : (
                      <div className="mt-3 p-4 bg-slate-950/70 border border-dashed border-slate-800 rounded-xl text-center">
                        <Smartphone size={24} className="text-slate-600 mx-auto mb-1" />
                        <p className="text-xs font-bold text-slate-400">Belum Ada Kode Pairing Aktif</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* SECTION 2: WORKSPACE PROFILE & REGIONAL PREFERENCES */}
      <form onSubmit={handleSaveWorkspaceSettings} className="space-y-6">
        
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <User size={16} className="text-blue-400" />
            Profil Workspace & Regional
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Nama Workspace</label>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Zona Waktu Operasional</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Asia/Makassar (WITA)">Asia/Makassar (WITA - UTC+8)</option>
                <option value="Asia/Jakarta (WIB)">Asia/Jakarta (WIB - UTC+7)</option>
                <option value="Asia/Jayapura (WIT)">Asia/Jayapura (WIT - UTC+9)</option>
                <option value="UTC">UTC (Coordinated Universal Time)</option>
              </select>
            </div>
          </div>
        </div>

        {/* AI Routing & Smart Assistance Defaults */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles size={16} className="text-amber-400" />
            Model AI Bawaan & Smart Routing
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Engine Smart Reply Default</label>
              <select
                value={aiDraftModel}
                onChange={(e) => setAiDraftModel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="gemini-3.7-flash">Google AI Studio (Gemini 3.7 Flash)</option>
                <option value="gpt-4o">ChatGPT (GPT-4o)</option>
                <option value="claude-3-5-sonnet">Claude (Claude 3.5 Sonnet)</option>
                <option value="dola-assistant-v2">Dola</option>
                <option value="qwen-2.5-72b">Qwen (Qwen 2.5 72B)</option>
              </select>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800 rounded-xl">
              <div>
                <span className="font-bold text-white block">Analisis Sentimen & Urgensi Otomatis</span>
                <span className="text-[11px] text-slate-400">Otomatis deteksi prioritas pesan masuk dari WhatsApp/Telegram</span>
              </div>
              <input
                type="checkbox"
                checked={autoReplyEnabled}
                onChange={(e) => setAutoReplyEnabled(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Data Retention & Backup */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Database size={16} className="text-emerald-400" />
            Penyimpanan & Cadangan Data Sistem
          </h3>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-950 border border-slate-800 rounded-2xl">
            <div>
              <p className="font-bold text-xs text-white">Ekspor Cadangan Lengkap (JSON Export)</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Unduh arsip terenkripsi berisi seluruh riwayat chat WhatsApp/Telegram, kontak, konfigurasi AI, dan audit log.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportAllData}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 flex items-center gap-2 shrink-0 transition-colors cursor-pointer"
            >
              <Download size={14} />
              <span>Ekspor JSON</span>
            </button>
          </div>
        </div>

        {/* Action Button & Copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <span className="text-xs text-slate-500 font-mono">
            {t.copyright}
          </span>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all cursor-pointer"
            id="btn-save-settings"
          >
            <Save size={16} />
            <span>Simpan Semua Pengaturan</span>
          </button>
        </div>

      </form>

      </div>
    </div>
  );
};
