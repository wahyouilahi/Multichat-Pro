import React, { useState } from 'react';
import { 
  Shield, Key, User, Lock, Eye, EyeOff, Check, 
  AlertTriangle, Fingerprint, LogIn, X, Sparkles, CheckCircle2
} from 'lucide-react';
import { AppUser, UserRole } from '../../types';
import { ROLE_METADATA } from '../../utils/rbac';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: AppUser[];
  currentUser: AppUser;
  onLogin: (user: AppUser) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  users,
  currentUser,
  onLogin
}) => {
  const [activeTab, setActiveTab] = useState<'quick' | 'form'>('quick');
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const input = usernameOrEmail.trim().toLowerCase();
    const matchedUser = users.find(
      u => u.username.toLowerCase() === input || u.email.toLowerCase() === input
    );

    if (!matchedUser) {
      setErrorMessage('Username atau Email tidak ditemukan.');
      return;
    }

    if (matchedUser.status === 'suspended') {
      setErrorMessage('Akun ini sedang ditangguhkan. Hubungi Super Administrator.');
      return;
    }

    if (matchedUser.password && matchedUser.password !== password) {
      setErrorMessage('Password yang Anda masukkan salah.');
      return;
    }

    onLogin(matchedUser);
    onClose();
  };

  const handleQuickSelect = (user: AppUser) => {
    if (user.status === 'suspended') {
      setErrorMessage(`Akun ${user.name} sedang ditangguhkan.`);
      return;
    }
    onLogin(user);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 select-none">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-slate-900 to-blue-950/50 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
              <Fingerprint size={22} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">Login & Ganti Akun Pengguna</h2>
              <p className="text-xs text-slate-400">Pilih level hak akses atau masukkan kredensial akun</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab switch */}
        <div className="px-6 pt-4 flex gap-2 border-b border-slate-800/80 bg-slate-950/40">
          <button
            onClick={() => { setActiveTab('quick'); setErrorMessage(null); }}
            className={`pb-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'quick'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles size={14} />
            <span>Simulasi Cepat 4 Level (1-Click Switch)</span>
          </button>

          <button
            onClick={() => { setActiveTab('form'); setErrorMessage(null); }}
            className={`pb-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'form'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Key size={14} />
            <span>Form Login Kredensial</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          
          {errorMessage && (
            <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5 animate-in shake">
              <AlertTriangle size={16} className="text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {activeTab === 'quick' ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                Pilih salah satu akun di bawah untuk langsung menguji batasan dan izin operasional setiap level:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {users.map((u) => {
                  const meta = ROLE_METADATA[u.role];
                  const isCurrent = u.id === currentUser.id;

                  return (
                    <div
                      key={u.id}
                      onClick={() => handleQuickSelect(u)}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                        isCurrent
                          ? `${meta.badgeBorder} bg-slate-800/80 ring-2 ring-blue-500/40 shadow-lg`
                          : 'border-slate-800 bg-slate-950/60 hover:bg-slate-800/60 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}>
                          {meta.label}
                        </span>
                        {isCurrent ? (
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Check size={10} /> Sesi Aktif
                          </span>
                        ) : (
                          <span className="text-[10px] text-blue-400 font-medium">Klik untuk Login →</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5">
                        <img
                          src={u.avatar}
                          alt={u.name}
                          className="w-8 h-8 rounded-xl object-cover border border-slate-700 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-white truncate">{u.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono truncate">@{u.username}</p>
                        </div>
                      </div>

                      <div className="mt-2 pt-2 border-t border-slate-800/80 text-[10px] text-slate-400">
                        <span className="font-semibold text-slate-300">Password:</span> <span className="font-mono text-slate-400">{u.password || '••••••••'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Username atau Email
                </label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={usernameOrEmail}
                    onChange={(e) => setUsernameOrEmail(e.target.value)}
                    placeholder="superadmin atau wahyu.ilahi@beraucoal.co.id"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password akun..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-10 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
                <span className="font-bold text-slate-300 block mb-0.5">Petunjuk Kredensial Pengujian:</span>
                <p>• Super Admin: <span className="font-mono text-slate-300">superadmin</span> / <span className="font-mono text-slate-300">SuperAdmin@2026!</span></p>
                <p>• Administrator: <span className="font-mono text-slate-300">admin_siti</span> / <span className="font-mono text-slate-300">AdminPass#2026</span></p>
                <p>• Standard User: <span className="font-mono text-slate-300">user_budi</span> / <span className="font-mono text-slate-300">UserPass123!</span></p>
                <p>• Guest: <span className="font-mono text-slate-300">guest</span> / <span className="font-mono text-slate-300">Guest@2026</span></p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 flex items-center gap-2 cursor-pointer"
                >
                  <LogIn size={15} />
                  <span>Verifikasi & Masuk</span>
                </button>
              </div>
            </form>
          )}

        </div>

      </div>
    </div>
  );
};
