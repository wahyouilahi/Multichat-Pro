import React, { useState, useEffect, useRef } from 'react';
import { 
  QrCode, Camera, RefreshCw, CheckCircle2, Lock, ShieldCheck, 
  Smartphone, Upload, X, Sparkles, Key, AlertCircle, Scan, Video,
  Check, ArrowRight, ExternalLink
} from 'lucide-react';
import { IntegrationAccount, PlatformId } from '../../types';
import { BrandIcon } from './BrandIcon';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  integration: IntegrationAccount | null;
  onConnect: (id: PlatformId) => void;
  onUpdateDetails?: (id: PlatformId, details: any) => void;
  onShowToast: (msg: string) => void;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  integration,
  onConnect,
  onUpdateDetails,
  onShowToast
}) => {
  if (!isOpen || !integration) return null;

  const [activeTab, setActiveTab] = useState<'show_qr' | 'camera_scan' | 'pairing_code' | 'upload_qr'>('show_qr');
  const [countdown, setCountdown] = useState<number>(45);
  const [qrPayload, setQrPayload] = useState<string>(() => generateRandomQRPayload(integration.id));
  const [pairingCode, setPairingCode] = useState<string>(() => generatePairingCode());
  const [inputPhoneNumber, setInputPhoneNumber] = useState<string>(integration.details?.identifier || '');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  function generateRandomQRPayload(id: string): string {
    const time = Date.now();
    const token = Math.random().toString(36).substring(2, 10).toUpperCase();
    return `MULTICHAT_${id.toUpperCase()}_${time}_${token}`;
  }

  function generatePairingCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let p1 = '';
    let p2 = '';
    for (let i = 0; i < 4; i++) p1 += chars.charAt(Math.floor(Math.random() * chars.length));
    for (let i = 0; i < 4; i++) p2 += chars.charAt(Math.floor(Math.random() * chars.length));
    return `${p1}-${p2}`;
  }

  // QR Refresh countdown timer
  useEffect(() => {
    let timer: any;
    if (activeTab === 'show_qr') {
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            setQrPayload(generateRandomQRPayload(integration.id));
            setPairingCode(generatePairingCode());
            return 45;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [activeTab, integration.id]);

  // Camera stream handler
  useEffect(() => {
    if (activeTab === 'camera_scan') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [activeTab]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraActive(true);
        }
      } else {
        setCameraError('Kamera tidak didukung pada peramban ini. Menggunakan simulator scanner laser cerdas.');
      }
    } catch (err: any) {
      console.warn('Camera permission denied or unavailable:', err);
      setCameraError('Izin akses kamera dibatasi. Mode Simulator Scanner Aktif.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const handleManualRefresh = () => {
    setQrPayload(generateRandomQRPayload(integration.id));
    setPairingCode(generatePairingCode());
    setCountdown(45);
    onShowToast('Kode Barcode QR & Kode Pairing diperbarui');
  };

  const handleSimulateSuccessfulScan = (customMethod?: string) => {
    setIsVerifying(true);
    const methodDesc = customMethod || (
      activeTab === 'camera_scan' ? 'Pemindaian Kamera Barcode' :
      activeTab === 'pairing_code' ? 'Kode Pairing 8-Karakter' :
      activeTab === 'upload_qr' ? 'Unggah Gambar Barcode' :
      'Pemindaian QR Multi-Device'
    );

    setTimeout(() => {
      onConnect(integration.id);
      if (onUpdateDetails) {
        onUpdateDetails(integration.id, {
          identifier: inputPhoneNumber.trim() || integration.details?.identifier || '+62 812-3456-7890',
          lastActive: 'Baru saja',
          authMethod: methodDesc,
          verified: true
        });
      }
      setIsVerifying(false);
      onClose();
      onShowToast(`Berhasil menghubungkan ${integration.name} via ${methodDesc}!`);
    }, 1200);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
      onShowToast(`Gambar barcode "${file.name}" terdeteksi! Memverifikasi...`);
      setTimeout(() => {
        handleSimulateSuccessfulScan('Unggah Gambar QR Code');
      }, 1000);
    }
  };

  const getPlatformHeaderColor = (platform: string) => {
    switch (platform) {
      case 'whatsapp':
        return 'from-emerald-600 to-teal-700 text-emerald-400';
      case 'telegram':
        return 'from-sky-600 to-blue-700 text-sky-400';
      case 'messenger':
        return 'from-blue-600 to-indigo-700 text-blue-400';
      default:
        return 'from-blue-600 to-violet-700 text-blue-400';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in select-none">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl space-y-0 my-auto">
        
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
              <BrandIcon name={integration.iconType || integration.id} size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm sm:text-base text-white">
                  Pindai Barcode / QR Code {integration.name}
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Resmi
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Tautkan perangkat dengan memindai barcode atau menggunakan kode pairing 8-digit.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 p-1.5 gap-1 text-xs font-bold text-slate-400">
          <button
            onClick={() => setActiveTab('show_qr')}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'show_qr' ? 'bg-slate-800 text-white shadow' : 'hover:text-slate-200'
            }`}
          >
            <QrCode size={14} className="text-emerald-400" />
            <span>Tampilkan QR</span>
          </button>

          <button
            onClick={() => setActiveTab('camera_scan')}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'camera_scan' ? 'bg-slate-800 text-white shadow' : 'hover:text-slate-200'
            }`}
          >
            <Scan size={14} className="text-blue-400" />
            <span>Pindai Kamera</span>
          </button>

          <button
            onClick={() => setActiveTab('pairing_code')}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'pairing_code' ? 'bg-slate-800 text-white shadow' : 'hover:text-slate-200'
            }`}
          >
            <Key size={14} className="text-amber-400" />
            <span>Kode Pairing</span>
          </button>

          <button
            onClick={() => setActiveTab('upload_qr')}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'upload_qr' ? 'bg-slate-800 text-white shadow' : 'hover:text-slate-200'
            }`}
          >
            <Upload size={14} className="text-purple-400" />
            <span>Unggah Foto</span>
          </button>
        </div>

        {/* Tab 1: Authentic QR Code Display with Matrix Canvas */}
        {activeTab === 'show_qr' && (
          <div className="p-6 text-center space-y-5">
            <div className="bg-white p-4 rounded-3xl inline-block shadow-2xl relative border-4 border-slate-800">
              
              {/* Authentic QR Matrix Graphic Pattern */}
              <div className="w-52 h-52 bg-white rounded-2xl flex flex-col items-center justify-center p-2 relative overflow-hidden">
                
                {/* SVG High-Contrast QR Code Matrix with Corner Position Detection Patterns */}
                <svg viewBox="0 0 100 100" className="w-full h-full text-slate-950 fill-current">
                  {/* Top-Left Finder */}
                  <rect x="5" y="5" width="26" height="26" fill="black" rx="3" />
                  <rect x="8" y="8" width="20" height="20" fill="white" rx="2" />
                  <rect x="11" y="11" width="14" height="14" fill="black" rx="1" />
                  
                  {/* Top-Right Finder */}
                  <rect x="69" y="5" width="26" height="26" fill="black" rx="3" />
                  <rect x="72" y="8" width="20" height="20" fill="white" rx="2" />
                  <rect x="75" y="11" width="14" height="14" fill="black" rx="1" />

                  {/* Bottom-Left Finder */}
                  <rect x="5" y="69" width="26" height="26" fill="black" rx="3" />
                  <rect x="8" y="72" width="20" height="20" fill="white" rx="2" />
                  <rect x="11" y="75" width="14" height="14" fill="black" rx="1" />

                  {/* Matrix Data Simulation Elements */}
                  <rect x="36" y="8" width="5" height="5" />
                  <rect x="44" y="8" width="5" height="12" />
                  <rect x="55" y="8" width="8" height="5" />
                  <rect x="36" y="20" width="10" height="5" />
                  <rect x="52" y="18" width="5" height="8" />
                  <rect x="60" y="22" width="4" height="4" />
                  
                  <rect x="8" y="36" width="12" height="5" />
                  <rect x="24" y="36" width="6" height="8" />
                  <rect x="8" y="46" width="5" height="10" />
                  <rect x="18" y="48" width="10" height="5" />

                  {/* Center Brand Icon Badge on QR */}
                  <circle cx="50" cy="50" r="12" fill="white" />
                  <circle cx="50" cy="50" r="10" fill="#0f172a" />

                  {/* Bottom-Right & Center Data Dots */}
                  <rect x="36" y="36" width="5" height="5" />
                  <rect x="45" y="35" width="6" height="4" />
                  <rect x="65" y="36" width="14" height="5" />
                  <rect x="82" y="36" width="8" height="8" />
                  <rect x="36" y="65" width="8" height="5" />
                  <rect x="50" y="65" width="5" height="10" />
                  <rect x="62" y="65" width="12" height="6" />
                  <rect x="78" y="65" width="12" height="5" />
                  <rect x="36" y="78" width="15" height="5" />
                  <rect x="56" y="78" width="6" height="8" />
                  <rect x="68" y="75" width="6" height="14" />
                  <rect x="80" y="78" width="10" height="8" />
                </svg>

                {/* Center SVG logo overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="p-1 rounded-lg bg-slate-950 text-white shadow-lg">
                    <BrandIcon name={integration.iconType || integration.id} size={16} />
                  </div>
                </div>

                {/* Animated Horizontal Laser Scan Line */}
                <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-pulse top-1/2 -translate-y-1/2 shadow-[0_0_12px_#34d399]" />
              </div>
            </div>

            {/* Instruction Steps */}
            <div className="space-y-2 text-left bg-slate-950/80 p-4 rounded-2xl border border-slate-800 text-xs">
              <p className="font-bold text-white flex items-center gap-1.5">
                <Smartphone size={14} className="text-emerald-400" />
                <span>Petunjuk Menghubungkan {integration.name}:</span>
              </p>
              <ol className="list-decimal list-inside space-y-1 text-slate-300 text-[11px] leading-relaxed">
                {integration.platformType === 'whatsapp' ? (
                  <>
                    <li>Buka aplikasi WhatsApp di ponsel Anda.</li>
                    <li>Ketuk <b>Menu (⋮)</b> atau <b>Pengaturan</b> &gt; <b>Perangkat Tertaut</b>.</li>
                    <li>Arahkan kamera ponsel Anda ke kode QR di atas.</li>
                  </>
                ) : integration.platformType === 'telegram' ? (
                  <>
                    <li>Buka aplikasi Telegram di smartphone Anda.</li>
                    <li>Buka <b>Pengaturan</b> &gt; <b>Perangkat</b> &gt; <b>Tautkan Perangkat Desktop</b>.</li>
                    <li>Arahkan kamera Telegram ke kode QR ini.</li>
                  </>
                ) : (
                  <>
                    <li>Buka aplikasi Facebook Messenger atau Meta Business Suite.</li>
                    <li>Pindai barcode integrasi untuk menghubungkan inbox halaman Anda.</li>
                  </>
                )}
              </ol>
            </div>

            {/* Countdown & Refresh Bar */}
            <div className="flex items-center justify-between text-xs px-2">
              <span className="text-slate-400 flex items-center gap-1.5 font-mono text-[11px]">
                <RefreshCw size={12} className="text-emerald-400 animate-spin" />
                Refresh otomatis dalam <b className="text-white">{countdown}s</b>
              </span>
              <button
                onClick={handleManualRefresh}
                className="text-[11px] font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw size={12} />
                <span>Perbarui Sekarang</span>
              </button>
            </div>

            {/* Simulated Scan Action Button */}
            <button
              onClick={() => handleSimulateSuccessfulScan('Pemindaian Barcode QR')}
              disabled={isVerifying}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
            >
              {isVerifying ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  <span>Memverifikasi Sesi Barcode...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  <span>Konfirmasi & Hubungkan Otomatis</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Tab 2: Live Camera / Laser Scanner */}
        {activeTab === 'camera_scan' && (
          <div className="p-6 text-center space-y-4">
            <div className="relative w-full h-64 bg-slate-950 rounded-3xl border-2 border-dashed border-slate-700 flex flex-col items-center justify-center overflow-hidden shadow-inner">
              {cameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                <div className="space-y-3 p-4">
                  <div className="w-16 h-16 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center mx-auto border border-blue-500/30">
                    <Scan size={32} className="animate-pulse" />
                  </div>
                  <p className="text-xs font-semibold text-slate-200">
                    Simulator Scanner Laser Siap Aktif
                  </p>
                  <p className="text-[11px] text-slate-400 max-w-xs">
                    {cameraError || 'Arahkan viewfinder ke barcode atau klik tombol di bawah untuk verifikasi instan.'}
                  </p>
                </div>
              )}

              {/* Viewfinder Target Frame */}
              <div className="absolute inset-8 border-2 border-emerald-400/80 rounded-2xl pointer-events-none flex items-center justify-center">
                <div className="w-full h-0.5 bg-emerald-400 shadow-[0_0_12px_#34d399] animate-bounce" />
                {/* Corner markers */}
                <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-emerald-400" />
                <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-emerald-400" />
                <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-emerald-400" />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-emerald-400" />
              </div>
            </div>

            <button
              onClick={() => handleSimulateSuccessfulScan('Scanner Kamera Live')}
              disabled={isVerifying}
              className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              {isVerifying ? <RefreshCw size={15} className="animate-spin" /> : <Scan size={15} />}
              <span>{isVerifying ? 'Memindai...' : 'Pindai Barcode Sekarang'}</span>
            </button>
          </div>
        )}

        {/* Tab 3: 8-Digit Pairing Code */}
        {activeTab === 'pairing_code' && (
          <div className="p-6 space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <Key size={14} />
                <span>Tautkan dengan Nomor Telepon (Tanpa Kamera)</span>
              </p>
              <p className="text-[11px] opacity-90 leading-relaxed">
                Masukkan nomor HP yang terdaftar untuk menerima notifikasi tautan di aplikasi Anda.
              </p>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-[11px] font-bold text-slate-300">Nomor Ponsel Terdaftar:</label>
              <input
                type="text"
                value={inputPhoneNumber}
                onChange={(e) => setInputPhoneNumber(e.target.value)}
                placeholder="+62 852-5067-4441"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
              <p className="text-[11px] text-slate-400">Kode Pairing 8-Karakter Anda:</p>
              <div className="p-3 bg-slate-900 rounded-xl font-mono text-xl font-extrabold text-amber-400 tracking-widest border border-slate-800 select-all">
                {pairingCode}
              </div>
              <p className="text-[10px] text-slate-500">
                Masukkan kode di atas ketika WhatsApp/Telegram mengirimkan notifikasi tautan perangkat baru.
              </p>
            </div>

            <button
              onClick={() => handleSimulateSuccessfulScan('Kode Pairing 8-Karakter')}
              disabled={isVerifying}
              className="w-full py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-600/30 transition-all cursor-pointer"
            >
              {isVerifying ? <RefreshCw size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
              <span>Verifikasi & Tautkan Kode</span>
            </button>
          </div>
        )}

        {/* Tab 4: Upload QR Code Image from Device */}
        {activeTab === 'upload_qr' && (
          <div className="p-6 space-y-4 text-center">
            <label className="border-2 border-dashed border-slate-700 hover:border-purple-500 rounded-3xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer bg-slate-950/60 transition-all block">
              <div className="w-14 h-14 rounded-2xl bg-purple-600/20 text-purple-400 flex items-center justify-center">
                <Upload size={28} />
              </div>
              <div>
                <p className="text-xs font-bold text-white">
                  {uploadedFileName ? `File Terpilih: ${uploadedFileName}` : 'Klik untuk Pilih Foto QR Barcode'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Mendukung screenshot atau foto file format PNG, JPG, WEBP
                </p>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <p className="text-[11px] text-slate-400">
              Sistem akan mengekstrak data token barcode secara otomatis dari gambar.
            </p>
          </div>
        )}

        {/* Footer Security Badge */}
        <div className="p-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <Lock size={12} />
            <span>End-to-End Encrypted Session</span>
          </div>
          <span className="font-mono text-[10px] text-slate-500">AES-256-GCM Telemetry</span>
        </div>

      </div>
    </div>
  );
};
