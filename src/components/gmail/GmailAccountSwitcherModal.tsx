import React, { useState } from 'react';
import { 
  Mail, Check, Plus, Trash2, RefreshCw, Shield, 
  ExternalLink, Sparkles, X, CheckCircle2, AlertCircle, Bot, Zap
} from 'lucide-react';
import { ConnectedGmailAccount, PlatformId } from '../../types';

interface GmailAccountSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeEmail: string;
  accounts: ConnectedGmailAccount[];
  onSelectAccount: (email: string) => void;
  onAddAccount: (email: string, label: string) => void;
  onRemoveAccount?: (id: string) => void;
  onSyncAccount?: (email: string) => void;
}

export const GmailAccountSwitcherModal: React.FC<GmailAccountSwitcherModalProps> = ({
  isOpen,
  onClose,
  activeEmail,
  accounts,
  onSelectAccount,
  onAddAccount,
  onRemoveAccount,
  onSyncAccount
}) => {
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newEmailInput, setNewEmailInput] = useState('');
  const [newLabelInput, setNewLabelInput] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSyncing, setIsSyncing] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleAddNewAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');

    const email = newEmailInput.trim().toLowerCase();
    if (!email) {
      setEmailError('Mohon masukkan alamat Gmail atau Google Workspace.');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError('Format alamat email tidak valid.');
      return;
    }

    if (accounts.some(a => a.email.toLowerCase() === email)) {
      setEmailError('Akun Gmail ini sudah terdaftar dalam daftar koneksi.');
      return;
    }

    const label = newLabelInput.trim() || `Google Account (${email.split('@')[0]})`;
    onAddAccount(email, label);
    onSelectAccount(email);
    setNewEmailInput('');
    setNewLabelInput('');
    setIsAddingNew(false);
    showToast(`Akun ${email} berhasil ditambahkan dan dijadikan akun aktif untuk seluruh aplikasi AI.`);
  };

  const handleSync = (email: string) => {
    setIsSyncing(email);
    setTimeout(() => {
      setIsSyncing(null);
      if (onSyncAccount) onSyncAccount(email);
      showToast(`Layanan Google & AI Studio berhasil disinkronkan dengan ${email}`);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-xl w-full space-y-5 shadow-2xl animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        
        {/* Toast */}
        {toastMsg && (
          <div className="bg-blue-600 text-white font-bold px-4 py-2.5 rounded-2xl text-xs flex items-center gap-2 shadow-lg animate-in fade-in">
            <Sparkles size={14} className="animate-spin text-amber-300" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Modal Header */}
        <div className="flex justify-between items-start border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl">
              <Mail size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Penyambungan Layanan Gmail & AI Gateway
              </h2>
              <p className="text-xs text-slate-400">
                Pilih atau ganti alamat Gmail yang terhubung ke seluruh engine AI (Gemini, ChatGPT, Claude, IA Dola, IA Qwen).
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Global Active Account Badge */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-red-950/40 via-slate-900 to-blue-950/40 border border-red-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white font-black text-sm shadow-md">
              G
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white font-mono">{activeEmail}</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  Akun AI Aktif
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Semua model AI saat ini disinkronkan dengan email ini.
              </p>
            </div>
          </div>

          <button
            onClick={() => handleSync(activeEmail)}
            disabled={!!isSyncing}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            title="Sinkronkan token & kuota AI"
          >
            <RefreshCw size={13} className={isSyncing === activeEmail ? 'animate-spin text-blue-400' : ''} />
            <span className="hidden sm:inline text-[11px]">Sync</span>
          </button>
        </div>

        {/* List of Connected / Available Gmail Accounts */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Daftar Alamat Gmail Terdaftar ({accounts.length})
            </h3>
            <button
              onClick={() => setIsAddingNew(!isAddingNew)}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus size={13} />
              <span>{isAddingNew ? 'Batal Tambah' : 'Tambah Alamat Gmail Lain'}</span>
            </button>
          </div>

          {/* Form to Add New Gmail Account */}
          {isAddingNew && (
            <form onSubmit={handleAddNewAccount} className="p-4 bg-slate-950 border border-blue-500/40 rounded-2xl space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Plus size={14} className="text-blue-400" />
                  Hubungkan Alamat Gmail Baru
                </span>
                <span className="text-[10px] text-slate-400">OAuth / Google Workspace Ready</span>
              </div>

              <div className="space-y-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Alamat Email Google / Gmail:
                  </label>
                  <input
                    type="email"
                    value={newEmailInput}
                    onChange={(e) => setNewEmailInput(e.target.value)}
                    placeholder="contoh: wahyu.workspace@gmail.com"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Label / Nama Pengenal (Opsional):
                  </label>
                  <input
                    type="text"
                    value={newLabelInput}
                    onChange={(e) => setNewLabelInput(e.target.value)}
                    placeholder="contoh: Wahyu Projek AI Tambahan"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {emailError && (
                  <p className="text-[11px] text-rose-400 flex items-center gap-1">
                    <AlertCircle size={12} />
                    <span>{emailError}</span>
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/20 cursor-pointer"
                >
                  <Check size={14} />
                  <span>Simpan & Tautkan ke AI</span>
                </button>
              </div>
            </form>
          )}

          {/* Accounts List */}
          <div className="space-y-2">
            {accounts.map((acc) => {
              const isCurrentActive = acc.email.toLowerCase() === activeEmail.toLowerCase();
              return (
                <div
                  key={acc.id || acc.email}
                  className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isCurrentActive
                      ? 'bg-slate-800/90 border-blue-500/50 shadow-md ring-1 ring-blue-500/30'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`p-2.5 rounded-xl shrink-0 ${
                      isCurrentActive ? 'bg-red-500/20 text-red-300' : 'bg-slate-800 text-slate-400'
                    }`}>
                      <Mail size={16} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-white font-mono truncate">
                          {acc.email}
                        </span>
                        {acc.isDefault && (
                          <span className="px-2 py-0.2 rounded-full bg-slate-800 text-slate-400 text-[9px] font-bold border border-slate-700">
                            Default Bawaan
                          </span>
                        )}
                        {isCurrentActive && (
                          <span className="px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                            Sedang Dipilih
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                        {acc.label}
                      </p>
                      
                      {/* Connected AI services tags */}
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800/50">Gemini 3.7</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800/50">ChatGPT 4o</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800/50">Claude 3.5</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-violet-950 text-violet-300 border border-violet-800/50">IA Dola</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-fuchsia-950 text-fuchsia-300 border border-fuchsia-800/50">IA Qwen</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    {isCurrentActive ? (
                      <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 text-xs font-bold flex items-center gap-1.5 border border-emerald-500/20">
                        <CheckCircle2 size={14} />
                        <span>Aktif</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectAccount(acc.email);
                          showToast(`Berhasil berpindah ke akun AI Gmail: ${acc.email}`);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
                      >
                        Gunakan Akun Ini
                      </button>
                    )}

                    {!acc.isDefault && onRemoveAccount && (
                      <button
                        type="button"
                        onClick={() => {
                          onRemoveAccount(acc.id);
                          showToast(`Akun ${acc.email} dihapus dari daftar.`);
                        }}
                        className="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Hapus akun dari daftar"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI & Google Workspace Feature Highlights */}
        <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 text-[11px] text-slate-400 space-y-2">
          <div className="font-bold text-slate-200 flex items-center gap-1.5">
            <Shield size={13} className="text-emerald-400" />
            Integrasi Layanan Google & Seluruh Engine AI:
          </div>
          <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-400 pl-1">
            <li><strong className="text-slate-300">Google AI Studio Gemini:</strong> Menggunakan otentikasi akun Google terhubung untuk grounding, token cloud, dan context memory.</li>
            <li><strong className="text-slate-300">ChatGPT, Claude, Dola & Qwen:</strong> Sinkronisasi draf email langsung dan ekspor ke Gmail dari kotak chat.</li>
            <li><strong className="text-slate-300">Fleksibilitas Akun:</strong> Anda dapat berpindah akun kapan saja antara akun pribadi (<code className="text-amber-300 font-mono">wahyou.ilahi@gmail.com</code>) atau akun kantor/perusahaan (<code className="text-amber-300 font-mono">wahyu.ilahi@beraucoal.co.id</code>).</li>
          </ul>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end pt-2 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
