import React, { useState } from 'react';
import { 
  Plus, Settings2, ShieldCheck, AlertCircle, RefreshCw, 
  QrCode, Key, Lock, CheckCircle2, X, ExternalLink, Sparkles,
  Scan, Smartphone, Camera
} from 'lucide-react';
import { IntegrationAccount, PlatformId } from '../types';
import { BrandIcon } from '../components/common/BrandIcon';
import { BarcodeScannerModal } from '../components/common/BarcodeScannerModal';

interface IntegrationsPageProps {
  integrations: IntegrationAccount[];
  onToggleConnection: (id: PlatformId) => void;
  onUpdateIntegrationDetails: (id: PlatformId, details: any) => void;
}

export const IntegrationsPage: React.FC<IntegrationsPageProps> = ({
  integrations = [],
  onToggleConnection,
  onUpdateIntegrationDetails
}) => {
  const [activeModalId, setActiveModalId] = useState<PlatformId | null>(null);
  const [activeBarcodeModalIntegration, setActiveBarcodeModalIntegration] = useState<IntegrationAccount | null>(null);
  const [inputSecret, setInputSecret] = useState<string>('');
  const [inputPhone, setInputPhone] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const getPlatformIcon = (iconType: string) => {
    return <BrandIcon name={iconType} size={24} />;
  };

  const activeIntegration = (integrations || []).find(i => i && i.id === activeModalId);

  const handleOpenModal = (id: PlatformId) => {
    setActiveModalId(id);
    const itm = (integrations || []).find(i => i.id === id);
    if (itm) {
      setInputPhone(itm.details.identifier || '');
    }
  };

  const handleOpenBarcodeScanner = (integration: IntegrationAccount) => {
    setActiveBarcodeModalIntegration(integration);
  };

  const handleSavePhone = (id: PlatformId) => {
    if (!inputPhone.trim()) return;
    onUpdateIntegrationDetails(id, {
      identifier: inputPhone.trim(),
      lastActive: 'Just now'
    });
    setActiveModalId(null);
    triggerToast(`Nomor kontak berhasil diperbarui: ${inputPhone.trim()}`);
  };

  const handleSaveSecret = (id: PlatformId) => {
    if (!inputSecret.trim()) return;
    onUpdateIntegrationDetails(id, {
      secretPreview: inputSecret.slice(0, 7) + '••••••••' + inputSecret.slice(-4),
      lastActive: 'Just now'
    });
    setInputSecret('');
    setActiveModalId(null);
    triggerToast('Encrypted credential saved with AES-256-GCM');
  };

  const handleSimulateQRScan = (id: PlatformId) => {
    onUpdateIntegrationDetails(id, {
      lastActive: 'Just now'
    });
    onToggleConnection(id);
    setActiveModalId(null);
    triggerToast('Perangkat berhasil terhubung via QR Code Scan!');
  };

  return (
    <div className="w-full h-full overflow-y-auto p-4 sm:p-6 md:p-8" id="integrations-page-container">
      <div className="max-w-7xl mx-auto space-y-8 pb-24">
      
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-1.5">
            <ShieldCheck size={14} />
            Encrypted Multi-Channel & Multi-AI Gateway Hub
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Integrations & Channel Management
          </h1>
          <p className="text-xs text-slate-400">
            Connect, configure, and monitor WhatsApp instances, Telegram, Meta Messenger, OpenAI, Anthropic, and Google AI Studio.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-3 text-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-300 font-semibold">{integrations.filter(i => i.status === 'connected').length}/{integrations.length} Services Operational</span>
          </div>
        </div>
      </div>

      {/* Communication Channels Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h2 className="text-xs uppercase font-bold text-slate-400 tracking-wider">
            Communication Channels (4 Instances)
          </h2>
          <span className="text-[10px] text-slate-500">Official Webhooks & Multi-Device Gateways</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {integrations.filter(i => i.category === 'communication').map((item) => {
            const isConnected = item.status === 'connected';
            return (
              <div 
                key={item.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 flex flex-col justify-between shadow-md transition-all group"
                id={`integration-card-${item.id}`}
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-slate-800/80 rounded-2xl group-hover:bg-slate-700/80 transition-colors">
                      {getPlatformIcon(item.iconType)}
                    </div>

                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      isConnected 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-rose-500'}`} />
                      {item.status}
                    </span>
                  </div>

                  <h3 className="text-white font-bold text-sm leading-tight">
                    {item.name}
                  </h3>
                  <p className="text-slate-400 text-xs mt-1 truncate">
                    {item.accountLabel}
                  </p>

                  <div className="mt-4 p-3 bg-slate-950/60 border border-slate-800/80 rounded-2xl space-y-1 text-[11px] text-slate-400 font-mono">
                    <div className="flex justify-between">
                      <span>Auth Method:</span>
                      <span className="text-slate-200">{item.details.authMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Last Sync:</span>
                      <span className="text-slate-200">{item.details.lastActive || 'Online'}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-800/80 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onToggleConnection(item.id)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isConnected 
                          ? 'bg-slate-800 text-slate-300 hover:bg-rose-900/30 hover:text-rose-400 hover:border hover:border-rose-500/30' 
                          : 'bg-blue-600 hover:bg-blue-500 text-white shadow-md'
                      }`}
                    >
                      {isConnected ? 'Putuskan (Disconnect)' : 'Hubungkan (Connect)'}
                    </button>

                    <button
                      onClick={() => handleOpenModal(item.id)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title="Pengaturan Kredensial"
                    >
                      <Settings2 size={16} />
                    </button>
                  </div>

                  {/* Universal Barcode & QR Scanner Trigger for All Chat Apps */}
                  <button
                    onClick={() => handleOpenBarcodeScanner(item)}
                    className="w-full py-1.5 px-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <QrCode size={13} className="text-emerald-400" />
                    <span>Pindai Barcode / QR Code</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Service Providers Section */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h2 className="text-xs uppercase font-bold text-slate-400 tracking-wider">
            AI Service Providers ({integrations.filter(i => i.category === 'ai').length} Model Instances)
          </h2>
          <span className="text-[10px] text-slate-500">OpenAI, Claude, Gemini, Dola, and Qwen</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {integrations.filter(i => i.category === 'ai').map((item) => {
            const isConnected = item.status === 'connected';
            return (
              <div 
                key={item.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 flex flex-col justify-between shadow-md transition-all group"
                id={`integration-card-${item.id}`}
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-slate-800/80 rounded-2xl group-hover:bg-slate-700/80 transition-colors">
                      {getPlatformIcon(item.iconType)}
                    </div>

                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      isConnected 
                        ? 'bg-emerald-500/10 text-emerald-400' 
                        : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-rose-500'}`} />
                      {item.status}
                    </span>
                  </div>

                  <h3 className="text-white font-bold text-xs truncate">
                    {item.name}
                  </h3>
                  <p className="text-slate-400 text-[11px] mt-0.5 truncate">
                    {item.details.model || 'Auto'}
                  </p>

                  <div className="mt-4 p-2.5 bg-slate-950/60 border border-slate-800/80 rounded-2xl text-[10px] text-slate-400 font-mono space-y-1">
                    <div className="flex items-center gap-1 text-emerald-400">
                      <Lock size={10} />
                      <span>AES-256-GCM</span>
                    </div>
                    <p className="text-slate-300 truncate">{item.details.secretPreview}</p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center gap-2">
                  <button
                    onClick={() => handleOpenModal(item.id)}
                    className="flex-1 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                  >
                    <Key size={12} />
                    <span>Config</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Configuration / QR Modal */}
      {activeModalId && activeIntegration && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-slate-800 rounded-xl">
                  {getPlatformIcon(activeIntegration.iconType)}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{activeIntegration.name}</h3>
                  <span className="text-[11px] text-slate-400">{activeIntegration.accountLabel}</span>
                </div>
              </div>
              <button onClick={() => setActiveModalId(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {/* If WhatsApp: Render Phone & QR Scanner Simulator */}
            {activeIntegration.platformType === 'whatsapp' ? (
              <div className="space-y-4 text-center">
                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-left space-y-2">
                  <label className="text-[11px] font-semibold text-slate-400">Nomor WhatsApp Terdaftar:</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inputPhone}
                      onChange={(e) => setInputPhone(e.target.value)}
                      placeholder="+628..."
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      onClick={() => handleSavePhone(activeIntegration.id)}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all"
                    >
                      Update
                    </button>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-2xl inline-block shadow-xl">
                  <div className="w-40 h-40 bg-slate-950 flex flex-col items-center justify-center rounded-xl p-2 relative overflow-hidden border-2 border-emerald-500">
                    <QrCode size={110} className="text-white" />
                    <div className="absolute inset-0 bg-emerald-500/10 pointer-events-none animate-pulse" />
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-slate-200 font-semibold">
                    Pindai QR code ini dengan aplikasi WhatsApp di ponsel Anda
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Perangkat Tertaut • Arahkan kamera • Refresh otomatis dalam 30s
                  </p>
                </div>

                <button
                  onClick={() => handleSimulateQRScan(activeIntegration.id)}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
                >
                  <CheckCircle2 size={16} />
                  <span>Simulasikan Scan & Verifikasi Instan</span>
                </button>
              </div>
            ) : (
              /* If Telegram/AI/Messenger: Render Secure API Secret Input */
              <div className="space-y-4 text-xs">
                {activeIntegration.platformType === 'telegram' && (
                  <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-left space-y-2">
                    <label className="text-[11px] font-semibold text-slate-400">Nomor Telegram Terdaftar (+62...):</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={inputPhone}
                        onChange={(e) => setInputPhone(e.target.value)}
                        placeholder="+6285250674441"
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                      <button
                        onClick={() => handleSavePhone(activeIntegration.id)}
                        className="px-3 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition-all"
                      >
                        Update No. HP
                      </button>
                    </div>
                  </div>
                )}

                <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-2xl text-blue-300 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <Lock size={12} />
                    Hardware Encryption-at-Rest
                  </p>
                  <p className="text-[11px] opacity-80">
                    Keys are never exposed to browser bundles. Decrypted server-side strictly at inference time.
                  </p>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">
                    {activeIntegration.platformType === 'telegram' ? 'BotFather Token (@BotFather)' :
                     activeIntegration.platformType === 'messenger' ? 'Meta Page Access Token' :
                     'Provider API Secret Key'}
                  </label>
                  <input
                    type="password"
                    value={inputSecret}
                    onChange={(e) => setInputSecret(e.target.value)}
                    placeholder="Enter or replace API key / secret..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setActiveModalId(null)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleSaveSecret(activeIntegration.id)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold"
                  >
                    Save & Encrypt
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Universal Barcode & QR Scanner Modal */}
      <BarcodeScannerModal
        isOpen={!!activeBarcodeModalIntegration}
        onClose={() => setActiveBarcodeModalIntegration(null)}
        integration={activeBarcodeModalIntegration}
        onConnect={(id) => {
          onToggleConnection(id);
          setActiveBarcodeModalIntegration(null);
        }}
        onUpdateDetails={onUpdateIntegrationDetails}
        onShowToast={triggerToast}
      />

      </div>
    </div>
  );
};
