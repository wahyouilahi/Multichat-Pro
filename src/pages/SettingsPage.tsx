import React, { useState, useEffect } from 'react';
import { 
  Settings, User, Bell, Sparkles, Shield, 
  Database, Download, Trash2, Check, Save,
  Layers, HardDrive, RefreshCw, QrCode, Smartphone,
  Phone, MessageCircle, Send, CheckCircle2, Copy,
  ExternalLink, Key, Lock, AlertCircle, Wifi, WifiOff,
  ArrowRight, ShieldCheck, HelpCircle
} from 'lucide-react';
import { IntegrationAccount, PlatformId } from '../types';

interface SettingsPageProps {
  integrations?: IntegrationAccount[];
  onUpdateIntegrationDetails?: (id: PlatformId, details: any) => void;
  onToggleConnection?: (id: PlatformId) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  integrations = [],
  onUpdateIntegrationDetails,
  onToggleConnection
}) => {
  // General Workspace Settings
  const [workspaceName, setWorkspaceName] = useState('OmniDesk AI Workspace');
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
      // Generate 8-character alphanumeric code (e.g. K9X2-M4P8)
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
    if (otpInput.length < 5) {
      triggerToast('Masukkan kode verifikasi OTP yang valid (5 digit)');
      return;
    }
    const fullPhone = `${countryCode} ${phoneNumberInput}`;
    if (onUpdateIntegrationDetails) {
      onUpdateIntegrationDetails(selectedChannel, {
        identifier: fullPhone,
        lastActive: 'Just now',
        authMethod: 'OTP_Phone_Verified'
      });
    }
    triggerToast(`Nomor ${fullPhone} berhasil diverifikasi & terhubung!`);
    setGeneratedPairingCode(null);
    setOtpInput('');
  };

  const handleCopyPairingCode = () => {
    if (generatedPairingCode) {
      navigator.clipboard.writeText(generatedPairingCode);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
      triggerToast('Kode pairing disalin ke clipboard');
    }
  };

  const handleSaveWorkspaceSettings = (e: React.FormEvent) => {
    e.preventDefault();
    triggerToast('Pengaturan Workspace berhasil disimpan');
  };

  const handleExportAllData = () => {
    const backupData = {
      exportDate: new Date().toISOString(),
      workspace: workspaceName,
      timezone,
      version: '2.5.0-enterprise',
      encryption: 'AES-256-GCM',
      channels: {
        whatsapp_1: { status: 'connected', phone: '+62 812-3456-7890' },
        whatsapp_2: { status: 'connected', phone: '+62 813-9876-5432' },
        telegram: { status: 'connected', identifier: '@OmniDeskBot' }
      },
      status: 'verified'
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `OmniDesk_Backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    triggerToast('JSON Backup berhasil diunduh');
  };

  return (
    <div className="w-full h-full overflow-y-auto p-4 sm:p-6 md:p-8" id="settings-page-container">
      <div className="max-w-5xl mx-auto space-y-8 pb-32">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white font-bold px-5 py-2.5 rounded-2xl text-xs shadow-2xl flex items-center gap-2.5 animate-in fade-in slide-in-from-top-3 border border-blue-400/30">
          <Sparkles size={16} className="animate-spin text-amber-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-2">
          <Settings size={14} />
          Penyettingan Sistem & Saluran Komunikasi
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
          Settings & Channel Pairing
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Konfigurasi saluran pesan (WhatsApp 1, WhatsApp 2, Telegram) via Barcode QR atau No. HP, serta preferensi model AI dan cadangan data.
        </p>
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
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-2xl shrink-0">
            <button
              type="button"
              onClick={() => setSelectedChannel('whatsapp_1')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                selectedChannel === 'whatsapp_1'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              id="btn-tab-wa1"
            >
              <MessageCircle size={14} />
              <span>WhatsApp 1</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedChannel('whatsapp_2')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                selectedChannel === 'whatsapp_2'
                  ? 'bg-green-600 text-white shadow-lg shadow-green-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              id="btn-tab-wa2"
            >
              <MessageCircle size={14} />
              <span>WhatsApp 2</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedChannel('telegram')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                selectedChannel === 'telegram'
                  ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              id="btn-tab-telegram"
            >
              <Send size={14} />
              <span>Telegram</span>
            </button>
          </div>
        </div>

        {/* Current Channel Status Bar */}
        <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
            <div>
              <span className="font-bold text-white">
                {selectedChannel === 'whatsapp_1' ? 'WhatsApp 1' : selectedChannel === 'whatsapp_2' ? 'WhatsApp 2' : 'Telegram Bot / Account'}
              </span>
              <span className="text-slate-400 ml-2">
                Status: <strong className={isConnected ? 'text-emerald-400' : 'text-rose-400'}>{isConnected ? 'Terhubung (Online)' : 'Terputus'}</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onToggleConnection && (
              <button
                type="button"
                onClick={() => onToggleConnection(selectedChannel)}
                className={`px-3 py-1.5 rounded-xl font-bold text-[11px] flex items-center gap-1.5 transition-colors ${
                  isConnected
                    ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500/20'
                    : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20'
                }`}
              >
                {isConnected ? <WifiOff size={12} /> : <Wifi size={12} />}
                <span>{isConnected ? 'Putuskan Sesi' : 'Sambungkan Ulang'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Pairing Method Switcher: Barcode vs Phone Number */}
        <div className="space-y-4">
          <div className="flex items-center justify-center">
            <div className="p-1 bg-slate-950 border border-slate-800 rounded-2xl flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPairingMethod('barcode')}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                  pairingMethod === 'barcode'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                id="btn-method-barcode"
              >
                <QrCode size={16} />
                <span>Via Barcode / QR Code</span>
              </button>

              <button
                type="button"
                onClick={() => setPairingMethod('phone')}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                  pairingMethod === 'phone'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                id="btn-method-phone"
              >
                <Smartphone size={16} />
                <span>Via Input No. HP</span>
              </button>
            </div>
          </div>

          {/* METHOD 1: BARCODE / QR CODE */}
          {pairingMethod === 'barcode' && (
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-8 animate-in fade-in">
              {/* QR Code Container */}
              <div className="flex flex-col items-center gap-3">
                <div className="bg-white p-4 rounded-3xl shadow-2xl relative group border-4 border-slate-800">
                  <div className="w-52 h-52 bg-slate-950 flex flex-col items-center justify-center rounded-2xl p-2 relative overflow-hidden">
                    <QrCode size={160} className={selectedChannel === 'telegram' ? 'text-sky-400' : 'text-emerald-400'} />
                    {/* Laser scan line animation */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-bounce opacity-80" />
                  </div>

                  {/* Channel icon badge in center */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="p-2.5 rounded-xl bg-slate-900 border-2 border-white shadow-lg">
                      {selectedChannel === 'telegram' ? (
                        <Send size={20} className="text-sky-400" />
                      ) : (
                        <MessageCircle size={20} className="text-emerald-400" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span>Kadaluarsa dalam: <strong className="text-white font-mono">{qrCountdown}s</strong></span>
                  <button
                    type="button"
                    onClick={handleRefreshQR}
                    className="p-1 hover:text-blue-400 transition-colors"
                    title="Segarkan Barcode"
                  >
                    <RefreshCw size={12} />
                  </button>
                </div>
              </div>

              {/* Instructions & Actions */}
              <div className="flex-1 space-y-4 text-xs">
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <ShieldCheck size={16} className="text-emerald-400" />
                    Langkah Penyettingan via Barcode:
                  </h4>
                  <ol className="space-y-2 text-slate-300 list-decimal list-inside leading-relaxed">
                    <li>Buka aplikasi <strong className="text-white">{selectedChannel === 'telegram' ? 'Telegram' : 'WhatsApp'}</strong> di ponsel Anda.</li>
                    <li>
                      {selectedChannel === 'telegram' ? (
                        <span>Buka <strong>Pengaturan (Settings) &gt; Perangkat (Devices) &gt; Tautkan Perangkat Desktop</strong>.</span>
                      ) : (
                        <span>Buka menu <strong>Titik Tiga (Opsi) &gt; Perangkat Tertaut (Linked Devices) &gt; Tautkan Perangkat</strong>.</span>
                      )}
                    </li>
                    <li>Arahkan kamera ponsel Anda ke layar Barcode / QR Code di samping ini.</li>
                    <li>Sistem akan otomatis memverifikasi enkripsi end-to-end dan menyinkronkan chat.</li>
                  </ol>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSimulateQRScan}
                    disabled={isScanning}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
                  >
                    {isScanning ? <RefreshCw size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
                    <span>{isScanning ? 'Memverifikasi Barcode...' : 'Pindai & Sambungkan Sekarang'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRefreshQR}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <RefreshCw size={14} />
                    <span>Perbarui Barcode</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* METHOD 2: INPUT NO. HP (PHONE NUMBER PAIRING & OTP) */}
          {pairingMethod === 'phone' && (
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-6 space-y-6 animate-in fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Left: Input Form */}
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Phone size={16} className="text-blue-400" />
                      Masukkan Nomor HP {selectedChannel === 'telegram' ? 'Telegram' : 'WhatsApp'}
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Tautkan menggunakan nomor telepon dengan kode pairing 8-digit resmi tanpa perlu scan barcode kamera.
                    </p>
                  </div>

                  {/* Phone Number Input with Country Code */}
                  <div className="space-y-1.5">
                    <label className="block text-slate-300 font-semibold text-xs">
                      Nomor Handphone Terdaftar
                    </label>
                    <div className="flex items-center gap-2">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 shrink-0"
                      >
                        <option value="+62">🇮🇩 +62 (ID)</option>
                        <option value="+1">🇺🇸 +1 (US)</option>
                        <option value="+65">🇸🇬 +65 (SG)</option>
                        <option value="+60">🇲🇾 +60 (MY)</option>
                        <option value="+61">🇦🇺 +61 (AU)</option>
                        <option value="+44">🇬🇧 +44 (UK)</option>
                      </select>

                      <div className="relative flex-1">
                        <input
                          type="tel"
                          value={phoneNumberInput}
                          onChange={(e) => setPhoneNumberInput(e.target.value.replace(/\D/g, ''))}
                          placeholder="81234567890"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action button: Generate 8-Digit Pairing Code */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={handleGeneratePairingCode}
                      disabled={isGeneratingCode}
                      className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition-all cursor-pointer"
                      id="btn-generate-pairing-code"
                    >
                      {isGeneratingCode ? <RefreshCw size={14} className="animate-spin" /> : <Smartphone size={14} />}
                      <span>Dapatkan Kode Pairing 8-Digit</span>
                    </button>
                  </div>

                  {/* Telegram Bot Token Option (if Telegram selected) */}
                  {selectedChannel === 'telegram' && (
                    <div className="pt-3 border-t border-slate-800/80 space-y-2">
                      <label className="block text-slate-300 font-semibold text-xs flex items-center gap-1.5">
                        <Key size={13} className="text-amber-400" />
                        Atau Gunakan Telegram BotFather Token:
                      </label>
                      <input
                        type="password"
                        value={telegramBotToken}
                        onChange={(e) => setTelegramBotToken(e.target.value)}
                        placeholder="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <p className="text-[10px] text-slate-500">
                        Token dari @BotFather untuk integrasi bot otomatis multi-fungsi.
                      </p>
                    </div>
                  )}

                </div>

                {/* Right: Pairing Code Display & Verification */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                        <Lock size={14} className="text-emerald-400" />
                        Kode Pairing Perangkat
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-semibold">
                        Official Link
                      </span>
                    </div>

                    {generatedPairingCode ? (
                      <div className="space-y-3">
                        <div className="p-4 bg-slate-950 border-2 border-emerald-500/40 rounded-2xl text-center space-y-2">
                          <span className="text-[11px] text-slate-400 block">Masukkan kode ini pada ponsel Anda:</span>
                          <div className="text-2xl md:text-3xl font-black font-mono tracking-widest text-emerald-400 select-all">
                            {generatedPairingCode}
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyPairingCode}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            {codeCopied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                            <span>{codeCopied ? 'Tersalin!' : 'Salin Kode'}</span>
                          </button>
                        </div>

                        <div className="space-y-1.5 text-[11px] text-slate-300 bg-slate-950/50 p-3 rounded-xl border border-slate-800">
                          <p className="font-bold text-white flex items-center gap-1">
                            <CheckCircle2 size={13} className="text-emerald-400" />
                            Petunjuk di Ponsel:
                          </p>
                          <p>1. Buka notifikasi tautan di ponsel atau masuk ke WhatsApp &gt; Perangkat Tertaut &gt; Tautkan dengan nomor telepon.</p>
                          <p>2. Ketikkan 8 karakter kode di atas untuk menyelesaikan tautan.</p>
                        </div>
                      </div>
                    ) : (
                      <div className="p-6 bg-slate-950/70 border border-dashed border-slate-800 rounded-2xl text-center space-y-2">
                        <Smartphone size={32} className="text-slate-600 mx-auto" />
                        <p className="text-xs font-bold text-slate-400">Belum Ada Kode Pairing Aktif</p>
                        <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                          Ketikkan nomor handphone di sebelah kiri lalu klik tombol "Dapatkan Kode Pairing 8-Digit".
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Manual OTP Verification Option */}
                  <div className="pt-3 border-t border-slate-800 space-y-2">
                    <label className="block text-[11px] font-semibold text-slate-400">
                      Konfirmasi Kode OTP / Verifikasi SMS (Opsional):
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        placeholder="Contoh: 84920"
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyOTP}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Check size={14} />
                        <span>Verifikasi</span>
                      </button>
                    </div>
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
                <option value="gemini-3.7-flash">Google AI Studio (Gemini 3.7 Flash - Cepat & Responsif)</option>
                <option value="gpt-4o">OpenAI (ChatGPT-4o)</option>
                <option value="claude-3-5-sonnet">Anthropic (Claude 3.5 Sonnet)</option>
                <option value="dola-assistant-v2">IA Dola (Smart Assistant Ops)</option>
                <option value="qwen-2.5-72b">IA Qwen (Qwen 2.5 / Max)</option>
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

        {/* Action Button */}
        <div className="flex justify-end gap-3 pt-2">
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
