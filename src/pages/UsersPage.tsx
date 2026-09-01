import React, { useState } from 'react';
import { 
  Users, UserPlus, Shield, Key, Lock, Eye, EyeOff, 
  CheckCircle2, AlertTriangle, Search, Filter, RefreshCw, 
  Trash2, Edit3, UserCheck, ShieldAlert, ShieldCheck, 
  Check, X, Sparkles, HelpCircle, Layers, ArrowRight,
  Fingerprint, Phone, Mail, Building, Clock, ChevronRight
} from 'lucide-react';
import { AppUser, UserRole, UserStatus } from '../types';
import { 
  ROLE_METADATA, 
  ROLE_PERMISSIONS, 
  ACCESS_MATRIX, 
  canManageTargetUser, 
  canEditRole, 
  canDeleteUser 
} from '../utils/rbac';

interface UsersPageProps {
  users: AppUser[];
  currentUser: AppUser;
  onAddUser: (user: Omit<AppUser, 'id' | 'createdAt' | 'lastLogin'>) => void;
  onUpdateUser: (id: string, updates: Partial<AppUser>) => void;
  onChangePassword: (id: string, newPassword: string) => void;
  onDeleteUser: (id: string) => void;
  onSwitchUser: (user: AppUser) => void;
}

export const UsersPage: React.FC<UsersPageProps> = ({
  users,
  currentUser,
  onAddUser,
  onUpdateUser,
  onChangePassword,
  onDeleteUser,
  onSwitchUser
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'matrix' | 'policies'>('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  
  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // Target user for edit/password/delete
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);

  // New User Form State
  const [newUserData, setNewUserData] = useState<{
    name: string;
    username: string;
    email: string;
    password: string;
    role: UserRole;
    status: UserStatus;
    department: string;
    phone: string;
    notes: string;
  }>({
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'user',
    status: 'active',
    department: '',
    phone: '',
    notes: ''
  });

  // Edit User Form State
  const [editUserData, setEditUserData] = useState<Partial<AppUser>>({});

  // Change Password Form State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewUserPassword, setShowNewUserPassword] = useState(false);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Password Generator Helper
  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%^&*';
    let pwd = '';
    for (let i = 0; i < 14; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pwd;
  };

  // Filtered Users
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.department || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = selectedRoleFilter === 'all' || user.role === selectedRoleFilter;
    const matchesStatus = selectedStatusFilter === 'all' || user.status === selectedStatusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Stats calculation
  const totalUsers = users.length;
  const superAdminCount = users.filter(u => u.role === 'super_admin').length;
  const adminCount = users.filter(u => u.role === 'admin').length;
  const standardUserCount = users.filter(u => u.role === 'user').length;
  const guestCount = users.filter(u => u.role === 'guest').length;

  // Handle Submit Add User
  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserData.name || !newUserData.username || !newUserData.email || !newUserData.password) {
      triggerToast('Harap isi semua field wajib (Nama, Username, Email, Password)');
      return;
    }

    // Check duplicate username or email
    const usernameExists = users.some(u => u.username.toLowerCase() === newUserData.username.toLowerCase());
    if (usernameExists) {
      triggerToast('Username sudah digunakan. Gunakan username lain.');
      return;
    }

    onAddUser({
      name: newUserData.name,
      username: newUserData.username,
      email: newUserData.email,
      password: newUserData.password,
      role: newUserData.role,
      status: newUserData.status,
      department: newUserData.department || 'Operations Team',
      phone: newUserData.phone || '+62 812-0000-0000',
      avatar: `https://images.unsplash.com/photo-${1534528741775 + users.length}?w=150&auto=format&fit=crop&q=80`,
      notes: newUserData.notes || 'Dibuat melalui modul User Management',
      twoFactorEnabled: false
    });

    setIsAddModalOpen(false);
    setNewUserData({
      name: '',
      username: '',
      email: '',
      password: '',
      role: 'user',
      status: 'active',
      department: '',
      phone: '',
      notes: ''
    });
    triggerToast(`User "${newUserData.name}" (${ROLE_METADATA[newUserData.role].label}) berhasil dibuat.`);
  };

  // Handle Submit Edit User
  const handleEditUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    onUpdateUser(selectedUser.id, editUserData);
    setIsEditModalOpen(false);
    setSelectedUser(null);
    triggerToast(`Data pengguna "${selectedUser.name}" berhasil diperbarui.`);
  };

  // Handle Submit Password Change
  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    if (!newPassword || newPassword.length < 6) {
      triggerToast('Password minimal harus 6 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      triggerToast('Konfirmasi password tidak cocok.');
      return;
    }

    onChangePassword(selectedUser.id, newPassword);
    setIsPasswordModalOpen(false);
    setSelectedUser(null);
    setNewPassword('');
    setConfirmPassword('');
    triggerToast(`Password untuk user "${selectedUser.name}" berhasil diperbarui.`);
  };

  // Handle Confirm Delete User
  const handleConfirmDelete = () => {
    if (!selectedUser) return;
    const check = canDeleteUser(currentUser, selectedUser, users);
    if (!check.allowed) {
      triggerToast(check.reason || 'Tidak dapat menghapus user ini.');
      return;
    }

    onDeleteUser(selectedUser.id);
    setIsDeleteModalOpen(false);
    setSelectedUser(null);
    triggerToast(`User "${selectedUser.name}" telah dihapus.`);
  };

  return (
    <div className="w-full h-full overflow-y-auto p-4 sm:p-6 md:p-8 select-none" id="users-page-container">
      <div className="max-w-7xl mx-auto space-y-6 pb-24">

        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-blue-500/50 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-4">
            <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold">{toastMessage}</span>
          </div>
        )}

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-2">
              <ShieldCheck size={14} />
              Enterprise Role-Based Access Control (RBAC)
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Manajemen User & Password</span>
              <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 font-mono font-medium">
                4 Levels Active
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
              Pusat pengelolaan akun pengguna, kredensial password login, dan konfigurasi hak akses berjenjang: 
              <strong className="text-rose-400"> Super Admin</strong>, 
              <strong className="text-purple-400"> Admin</strong>, 
              <strong className="text-blue-400"> User</strong>, dan 
              <strong className="text-amber-400"> Guest</strong>.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {currentUser.role === 'super_admin' || currentUser.role === 'admin' ? (
              <button
                onClick={() => {
                  setNewUserData({
                    name: '',
                    username: '',
                    email: '',
                    password: generateRandomPassword(),
                    role: 'user',
                    status: 'active',
                    department: 'Operations Support',
                    phone: '+62 812-',
                    notes: ''
                  });
                  setIsAddModalOpen(true);
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
                id="btn-add-user"
              >
                <UserPlus size={16} />
                <span>Tambah User Baru</span>
              </button>
            ) : (
              <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
                <Lock size={14} className="text-amber-400" />
                <span>Mode Terbatas ({ROLE_METADATA[currentUser.role].label})</span>
              </div>
            )}
          </div>
        </div>

        {/* Live Role Simulation Switcher Banner (Restricted to Super Admin Only) */}
        {currentUser.role === 'super_admin' ? (
          <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-blue-950/40 border border-slate-800 p-4 sm:p-5 rounded-3xl space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-md">
                  {currentUser.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">Sesi Login Aktif: {currentUser.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold border ${ROLE_METADATA[currentUser.role].badgeBg} ${ROLE_METADATA[currentUser.role].badgeText} ${ROLE_METADATA[currentUser.role].badgeBorder}`}>
                      {ROLE_METADATA[currentUser.role].badgeLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Username: <span className="font-mono text-slate-300">@{currentUser.username}</span> • {currentUser.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Fingerprint size={16} className="text-emerald-400 shrink-0" />
                <span>Simulasikan login instan ke level lain (Khusus Super Admin):</span>
              </div>
            </div>

            {/* Quick Switch Role Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {users.map(u => {
                const isCurrent = u.id === currentUser.id;
                const meta = ROLE_METADATA[u.role];
                return (
                  <button
                    key={u.id}
                    onClick={() => {
                      onSwitchUser(u);
                      triggerToast(`Beralih sesi login ke: ${u.name} (${meta.label})`);
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden cursor-pointer ${
                      isCurrent 
                        ? `${meta.badgeBorder} bg-slate-900 shadow-md ring-2 ring-blue-500/40` 
                        : 'border-slate-800 bg-slate-950/60 hover:bg-slate-900/80 hover:border-slate-700'
                    }`}
                    id={`btn-simulate-switch-${u.role}`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${meta.badgeBg} ${meta.badgeText}`}>
                        {meta.label}
                      </span>
                      {isCurrent && (
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1">
                          <Check size={10} /> Aktif
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-white truncate">{u.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono truncate">@{u.username}</p>
                    <p className="text-[9px] text-slate-500 truncate mt-1">{meta.accessSummary}</p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/80 border border-slate-800 p-4 sm:p-5 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                <Lock size={20} />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white flex items-center gap-2">
                  <span>Proteksi Hak Akses Pengguna Terisolasi</span>
                  <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 font-normal">
                    {ROLE_METADATA[currentUser.role].label}
                  </span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Sesuai kebijakan keamanan sistem, hanya <strong>Super Admin</strong> yang memiliki wewenang untuk beralih identitas akun, melihat password, atau memodifikasi pengaturan pengguna lain.
                </p>
              </div>
            </div>

            <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 font-mono">
              Login Aktif: @{currentUser.username}
            </div>
          </div>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Akun</span>
            <p className="text-2xl font-black text-white mt-1">{totalUsers}</p>
            <span className="text-[10px] text-slate-500">Semua Level Pengguna</span>
          </div>

          <div className="bg-slate-900/80 border border-rose-900/30 p-4 rounded-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">Super Admin</span>
            <p className="text-2xl font-black text-rose-400 mt-1">{superAdminCount}</p>
            <span className="text-[10px] text-slate-500">Master Root Authority</span>
          </div>

          <div className="bg-slate-900/80 border border-purple-900/30 p-4 rounded-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">Administrator</span>
            <p className="text-2xl font-black text-purple-400 mt-1">{adminCount}</p>
            <span className="text-[10px] text-slate-500">Operations & User Admin</span>
          </div>

          <div className="bg-slate-900/80 border border-blue-900/30 p-4 rounded-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">Standard User</span>
            <p className="text-2xl font-black text-blue-400 mt-1">{standardUserCount}</p>
            <span className="text-[10px] text-slate-500">Operator Live Chat & AI</span>
          </div>

          <div className="bg-slate-900/80 border border-amber-900/30 p-4 rounded-2xl col-span-2 sm:col-span-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Guest / Demo</span>
            <p className="text-2xl font-black text-amber-400 mt-1">{guestCount}</p>
            <span className="text-[10px] text-slate-500">Read-Only Preview Tier</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'users'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
            id="tab-users-list"
          >
            <Users size={15} />
            <span>Daftar Pengguna & Kredensial Password ({users.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('matrix')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'matrix'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
            id="tab-access-matrix"
          >
            <Layers size={15} />
            <span>Matriks Batasan Hak Akses (Access Matrix)</span>
          </button>

          <button
            onClick={() => setActiveTab('policies')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'policies'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
            id="tab-security-policies"
          >
            <ShieldAlert size={15} />
            <span>Kebijakan Keamanan & Kredensial</span>
          </button>
        </div>

        {/* TAB 1: USERS LIST & CREDENTIAL SETTING */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            
            {/* Search & Filters */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
              <div className="relative w-full md:w-80">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, username, email, departemen..."
                  className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl py-2 pl-9 pr-8 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  id="input-search-users"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Role Filters */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto">
                <button
                  onClick={() => setSelectedRoleFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    selectedRoleFilter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Semua Role
                </button>
                <button
                  onClick={() => setSelectedRoleFilter('super_admin')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    selectedRoleFilter === 'super_admin' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'text-slate-400 hover:text-rose-300'
                  }`}
                >
                  Super Admin
                </button>
                <button
                  onClick={() => setSelectedRoleFilter('admin')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    selectedRoleFilter === 'admin' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'text-slate-400 hover:text-purple-300'
                  }`}
                >
                  Admin
                </button>
                <button
                  onClick={() => setSelectedRoleFilter('user')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    selectedRoleFilter === 'user' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'text-slate-400 hover:text-blue-300'
                  }`}
                >
                  User
                </button>
                <button
                  onClick={() => setSelectedRoleFilter('guest')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    selectedRoleFilter === 'guest' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-amber-300'
                  }`}
                >
                  Guest
                </button>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/70 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                      <th className="py-3.5 px-4">Pengguna & Departemen</th>
                      <th className="py-3.5 px-4">Username & Email</th>
                      <th className="py-3.5 px-4">Level / Hak Akses</th>
                      <th className="py-3.5 px-4">Password & Kredensial</th>
                      <th className="py-3.5 px-4">Status Akun</th>
                      <th className="py-3.5 px-4">Sesi Terakhir</th>
                      <th className="py-3.5 px-4 text-right">Aksi Kelola</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300 font-medium">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-500">
                          <Users size={32} className="mx-auto mb-2 opacity-40" />
                          <p className="text-xs">Tidak ada pengguna yang cocok dengan kriteria pencarian.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map(user => {
                        const meta = ROLE_METADATA[user.role];
                        const isCurrent = user.id === currentUser.id;
                        const canManage = canManageTargetUser(currentUser.role, user);

                        return (
                          <tr 
                            key={user.id} 
                            className={`hover:bg-slate-800/40 transition-colors ${isCurrent ? 'bg-blue-600/5' : ''}`}
                          >
                            {/* User Profile */}
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={user.avatar}
                                  alt={user.name}
                                  className="w-9 h-9 rounded-xl object-cover border border-slate-700 shrink-0"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-white truncate">{user.name}</span>
                                    {isCurrent && (
                                      <span className="text-[9px] bg-blue-500/20 text-blue-300 font-bold px-1.5 py-0.2 rounded">
                                        Anda
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[10px] text-slate-400 block truncate">
                                    {user.department || 'General Operations'}
                                  </span>
                                </div>
                              </div>
                            </td>

                            {/* Username & Email */}
                            <td className="py-3.5 px-4">
                              <span className="font-mono text-xs font-semibold text-slate-200 block truncate">
                                @{user.username}
                              </span>
                              <span className="text-[10px] text-slate-400 block truncate font-mono">
                                {user.email}
                              </span>
                            </td>

                            {/* Role Badge */}
                            <td className="py-3.5 px-4">
                              <div className="space-y-1">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}>
                                  {user.role === 'super_admin' && <Shield size={12} />}
                                  {user.role === 'admin' && <ShieldCheck size={12} />}
                                  {user.role === 'user' && <UserCheck size={12} />}
                                  {user.role === 'guest' && <HelpCircle size={12} />}
                                  <span>{meta.label}</span>
                                </span>
                                <span className="text-[9px] text-slate-500 block truncate">
                                  {meta.securityLevel}
                                </span>
                              </div>
                            </td>

                            {/* Password & Credential */}
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2">
                                {currentUser.role === 'super_admin' || isCurrent ? (
                                  <>
                                    <div className="bg-slate-950 px-2 py-1 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-300">
                                      {user.password ? (
                                        <span>••••••••</span>
                                      ) : (
                                        <span className="text-slate-500">Terenkripsi</span>
                                      )}
                                    </div>

                                    <button
                                      onClick={() => {
                                        setSelectedUser(user);
                                        setNewPassword('');
                                        setConfirmPassword('');
                                        setIsPasswordModalOpen(true);
                                      }}
                                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                                      title={isCurrent ? "Ubah Password Anda" : "Reset Password Pengguna"}
                                    >
                                      <Key size={13} />
                                    </button>
                                  </>
                                ) : (
                                  <div className="bg-slate-950/70 px-2.5 py-1 rounded-lg border border-slate-800/80 text-[10px] text-slate-500 flex items-center gap-1.5 font-sans">
                                    <Lock size={11} className="text-amber-400/80" />
                                    <span>Terkunci (Super Admin Only)</span>
                                  </div>
                                )}
                              </div>
                            </td>

                            {/* Status Toggle */}
                            <td className="py-3.5 px-4">
                              {currentUser.role === 'super_admin' && !isCurrent ? (
                                <button
                                  onClick={() => {
                                    const nextStatus: UserStatus = user.status === 'active' ? 'suspended' : 'active';
                                    onUpdateUser(user.id, { status: nextStatus });
                                    triggerToast(`Status akun "${user.name}" diubah menjadi: ${nextStatus.toUpperCase()}`);
                                  }}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                                    user.status === 'active'
                                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20'
                                  }`}
                                  title="Klik untuk ubah status akun"
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                                  <span>{user.status === 'active' ? 'Aktif' : 'Ditangguhkan'}</span>
                                </button>
                              ) : (
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                  user.status === 'active'
                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                                  <span>{user.status === 'active' ? 'Aktif' : 'Ditangguhkan'}</span>
                                </span>
                              )}
                            </td>

                            {/* Last Login */}
                            <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                              <div className="flex items-center gap-1.5">
                                <Clock size={12} className="text-slate-500 shrink-0" />
                                <span>{user.lastLogin || 'Belum login'}</span>
                              </div>
                            </td>

                            {/* Actions */}
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                
                                {/* Simulate Login as This User (Strictly Super Admin Only) */}
                                {currentUser.role === 'super_admin' && !isCurrent && (
                                  <button
                                    onClick={() => {
                                      onSwitchUser(user);
                                      triggerToast(`Beralih sesi login ke: ${user.name} (${meta.label})`);
                                    }}
                                    className="p-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 transition-colors cursor-pointer"
                                    title="Login / Beralih sebagai pengguna ini"
                                  >
                                    <UserCheck size={14} />
                                  </button>
                                )}

                                {/* Edit User Profile (Super Admin or Self) */}
                                {(currentUser.role === 'super_admin' || isCurrent) && (
                                  <button
                                    onClick={() => {
                                      setSelectedUser(user);
                                      setEditUserData({
                                        name: user.name,
                                        email: user.email,
                                        department: user.department,
                                        phone: user.phone,
                                        role: user.role,
                                        status: user.status,
                                        notes: user.notes
                                      });
                                      setIsEditModalOpen(true);
                                    }}
                                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                                    title={isCurrent ? "Edit Profil Saya" : "Edit Informasi Pengguna"}
                                  >
                                    <Edit3 size={14} />
                                  </button>
                                )}

                                {/* Delete User (Super Admin Only) */}
                                {currentUser.role === 'super_admin' && !isCurrent && (
                                  <button
                                    onClick={() => {
                                      setSelectedUser(user);
                                      setIsDeleteModalOpen(true);
                                    }}
                                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors cursor-pointer"
                                    title="Hapus Pengguna"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}

                                {/* Read-Only Indicator for standard users viewing other accounts */}
                                {currentUser.role !== 'super_admin' && !isCurrent && (
                                  <span className="text-[10px] text-slate-600 px-2 py-1 flex items-center gap-1 font-mono">
                                    <Lock size={10} /> Terproteksi
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ACCESS MATRIX & LIMITATIONS */}
        {activeTab === 'matrix' && (
          <div className="space-y-6">
            
            {/* 4 Role Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {(['super_admin', 'admin', 'user', 'guest'] as UserRole[]).map(roleKey => {
                const meta = ROLE_METADATA[roleKey];
                const perm = ROLE_PERMISSIONS[roleKey];
                return (
                  <div 
                    key={roleKey} 
                    className={`bg-slate-900/90 border ${meta.badgeBorder} p-5 rounded-3xl space-y-3 shadow-lg flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}>
                          {meta.label}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {meta.securityLevel.split(' - ')[0]}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-white mb-1.5">{meta.accessSummary}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{meta.description}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-800 space-y-1.5 text-xs text-slate-300">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Kirim Live Message:</span>
                        <span className={perm.canSendMessages ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                          {perm.canSendMessages ? '✓ Diizinkan' : '✗ Read-Only'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Kelola API Keys:</span>
                        <span className={perm.canManageIntegrations ? 'text-emerald-400 font-semibold' : 'text-slate-500 font-semibold'}>
                          {perm.canManageIntegrations ? '✓ Diizinkan' : '✗ Ditolak'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Audit & Security Logs:</span>
                        <span className={perm.canAccessSecurityLogs ? 'text-emerald-400 font-semibold' : 'text-slate-500 font-semibold'}>
                          {perm.canAccessSecurityLogs ? '✓ Diizinkan' : '✗ Ditolak'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Manajemen User:</span>
                        <span className={perm.canManageUsers ? 'text-emerald-400 font-semibold' : 'text-slate-500 font-semibold'}>
                          {perm.canManageUsers ? '✓ Diizinkan' : '✗ Ditolak'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Batas Kuota AI:</span>
                        <span className="text-blue-400 font-mono font-semibold">
                          {perm.maxDailyAIQueries > 10000 ? 'Unlimited' : `${perm.maxDailyAIQueries} / hari`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Matrix Table */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
              <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">Matriks Hak Akses Modul Lengkap (Detailed Access Matrix)</h3>
                  <p className="text-xs text-slate-400">Perbandingan batas operasional setiap level akun di OmniDesk AI</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/70 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                      <th className="py-3.5 px-4 w-1/4">Modul & Fitur Sistem</th>
                      <th className="py-3.5 px-4 w-1/4">Deskripsi Batasan</th>
                      <th className="py-3.5 px-4 text-center text-rose-400">Super Admin</th>
                      <th className="py-3.5 px-4 text-center text-purple-400">Admin</th>
                      <th className="py-3.5 px-4 text-center text-blue-400">User</th>
                      <th className="py-3.5 px-4 text-center text-amber-400">Guest</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-medium">
                    {ACCESS_MATRIX.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-white block">{row.module}</span>
                          <span className="text-[10px] text-slate-500 font-mono uppercase">{row.category}</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                          {row.description}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {typeof row.super_admin === 'boolean' ? (
                            row.super_admin ? (
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                                <Check size={14} /> Full
                              </span>
                            ) : (
                              <span className="text-rose-400 font-bold">✗</span>
                            )
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 font-semibold text-[10px]">
                              {row.super_admin}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {typeof row.admin === 'boolean' ? (
                            row.admin ? (
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                                <Check size={14} /> Full
                              </span>
                            ) : (
                              <span className="text-rose-400 font-bold">✗</span>
                            )
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 font-semibold text-[10px]">
                              {row.admin}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {typeof row.user === 'boolean' ? (
                            row.user ? (
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                                <Check size={14} /> Full
                              </span>
                            ) : (
                              <span className="text-rose-400 font-bold">✗</span>
                            )
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 font-semibold text-[10px]">
                              {row.user}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {typeof row.guest === 'boolean' ? (
                            row.guest ? (
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                                <Check size={14} /> View
                              </span>
                            ) : (
                              <span className="text-rose-400 font-bold">✗</span>
                            )
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 font-semibold text-[10px]">
                              {row.guest}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SECURITY POLICIES */}
        {activeTab === 'policies' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Password Policy */}
            <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-3xl space-y-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400">
                  <Key size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Standar Kompleksitas Password</h3>
                  <p className="text-xs text-slate-400">Enforcement keamanan kredensial login</p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Panjang Karakter Minimal</span>
                    <span className="text-slate-400 text-[11px]">Minimal 8 karakter (disarankan 12-14 karakter untuk Super Admin).</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Kombinasi Karakter Kompleks</span>
                    <span className="text-slate-400 text-[11px]">Wajib memuat huruf besar (A-Z), huruf kecil (a-z), angka (0-9), dan simbol khusus (!@#$%^&*).</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Enkripsi Salted Hash (Bcrypt / PBKDF2)</span>
                    <span className="text-slate-400 text-[11px]">Password tidak pernah disimpan dalam bentuk plaintext. Dilindungi hashing salt tingkat tinggi.</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Proteksi Brute-Force Rate Limiting</span>
                    <span className="text-slate-400 text-[11px]">Akun otomatis ditangguhkan setelah 5x kesalahan login berturut-turut selama 15 menit.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Privilege Boundary & Hierarchy */}
            <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-3xl space-y-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
                  <ShieldAlert size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Hierarki & Proteksi Akun (Privilege Boundary)</h3>
                  <p className="text-xs text-slate-400">Aturan ketat pencegahan eskalasi hak istimewa</p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <Lock size={15} className="text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Proteksi Akun Super Admin</span>
                    <span className="text-slate-400 text-[11px]">Akun Super Admin tidak dapat dihapus atau diubah rolenya oleh Admin, User, atau Guest.</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <Lock size={15} className="text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Wewenang Administrator Terbatas</span>
                    <span className="text-slate-400 text-[11px]">Admin dapat membuat dan mereset password pengguna level User dan Guest, namun tidak dapat memodifikasi sesama Admin atau Super Admin.</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <Lock size={15} className="text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Isolasi Kredensial User & Guest</span>
                    <span className="text-slate-400 text-[11px]">User dan Guest diblokir dari seluruh menu manajemen akun, audit log keamanan, dan token API.</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <Lock size={15} className="text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Sandboxing Mode Tamu (Guest)</span>
                    <span className="text-slate-400 text-[11px]">Pengguna Guest hanya berstatus read-only (tidak dapat mengirim pesan chat keluar ataupun menyimpan perubahan).</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: ADD NEW USER */}
      {/* ========================================================================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                  <UserPlus size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Tambah Pengguna Baru</h3>
                  <p className="text-[11px] text-slate-400">Buat akun login dan tetapkan level hak akses</p>
                </div>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateUserSubmit} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Nama Lengkap *</label>
                  <input
                    type="text"
                    required
                    value={newUserData.name}
                    onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
                    placeholder="Contoh: Ahmad Fauzi"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Username Login *</label>
                  <input
                    type="text"
                    required
                    value={newUserData.username}
                    onChange={(e) => setNewUserData({ ...newUserData, username: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                    placeholder="contoh: ahmad_fauzi"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-500 font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Alamat Email *</label>
                  <input
                    type="email"
                    required
                    value={newUserData.email}
                    onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
                    placeholder="ahmad.fauzi@beraucoal.co.id"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-500 font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Departemen / Divisi</label>
                  <input
                    type="text"
                    value={newUserData.department}
                    onChange={(e) => setNewUserData({ ...newUserData, department: e.target.value })}
                    placeholder="Contoh: Technical Support"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Password Setting with Generator */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-slate-300">Password Login Awal *</label>
                  <button
                    type="button"
                    onClick={() => {
                      const pwd = generateRandomPassword();
                      setNewUserData({ ...newUserData, password: pwd });
                      setShowNewUserPassword(true);
                      triggerToast('Password aman otomatis dibuat.');
                    }}
                    className="text-[10px] text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles size={11} /> Generate Acak
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showNewUserPassword ? 'text' : 'password'}
                    required
                    value={newUserData.password}
                    onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                    placeholder="Minimal 6 karakter"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 pr-9 text-xs text-slate-200 placeholder-slate-500 font-mono focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewUserPassword(!showNewUserPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showNewUserPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {/* Role Selector */}
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Tingkatan Hak Akses (Role)</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['super_admin', 'admin', 'user', 'guest'] as UserRole[]).map((r) => {
                    const meta = ROLE_METADATA[r];
                    const isSelected = newUserData.role === r;
                    const isAllowed = canEditRole(currentUser.role, r);

                    return (
                      <button
                        type="button"
                        key={r}
                        disabled={!isAllowed}
                        onClick={() => setNewUserData({ ...newUserData, role: r })}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          !isAllowed ? 'opacity-40 cursor-not-allowed bg-slate-950 border-slate-800' :
                          isSelected 
                            ? `${meta.badgeBorder} ${meta.badgeBg} ring-1 ring-blue-500` 
                            : 'bg-slate-950 border-slate-800 hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-[11px] font-bold ${meta.badgeText}`}>{meta.label}</span>
                          {isSelected && <Check size={12} className={meta.badgeText} />}
                        </div>
                        <span className="text-[9px] text-slate-400 block truncate mt-0.5">{meta.accessSummary}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 cursor-pointer"
                >
                  Simpan & Buat Akun
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: CHANGE / RESET PASSWORD */}
      {/* ========================================================================= */}
      {isPasswordModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                  <Key size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Reset Password Pengguna</h3>
                  <p className="text-[11px] text-slate-400">Akun: <span className="font-semibold text-slate-200">{selectedUser.name}</span> (@{selectedUser.username})</p>
                </div>
              </div>
              <button 
                onClick={() => setIsPasswordModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
              
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-slate-300">Password Baru *</label>
                  <button
                    type="button"
                    onClick={() => {
                      const pwd = generateRandomPassword();
                      setNewPassword(pwd);
                      setConfirmPassword(pwd);
                      setShowPassword(true);
                      triggerToast('Password acak aman telah digenerate.');
                    }}
                    className="text-[10px] text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles size={11} /> Generate Aman
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Masukkan password baru..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 pr-9 text-xs text-slate-200 placeholder-slate-500 font-mono focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Konfirmasi Password Baru *</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang password baru..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-500 font-mono focus:outline-none focus:border-blue-500"
                />
                {confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-[10px] text-rose-400 mt-1 flex items-center gap-1">
                    <AlertTriangle size={11} /> Password tidak cocok
                  </p>
                )}
                {confirmPassword && newPassword === confirmPassword && (
                  <p className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1">
                    <Check size={11} /> Password cocok & terverifikasi
                  </p>
                )}
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
                <span className="font-bold text-slate-300 block">Kriteria Keamanan:</span>
                <p>• Minimal 6 karakter (disarankan 8+ karakter)</p>
                <p>• Password terenkripsi otomatis sebelum disimpan</p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!newPassword || newPassword !== confirmPassword}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  Perbarui Password
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: EDIT USER DETAILS */}
      {/* ========================================================================= */}
      {isEditModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                  <Edit3 size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Edit Profil & Hak Akses</h3>
                  <p className="text-[11px] text-slate-400">Pengguna: <span className="font-semibold text-slate-200">{selectedUser.name}</span></p>
                </div>
              </div>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditUserSubmit} className="space-y-4">
              
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={editUserData.name || ''}
                  onChange={(e) => setEditUserData({ ...editUserData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={editUserData.email || ''}
                    onChange={(e) => setEditUserData({ ...editUserData, email: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Departemen</label>
                  <input
                    type="text"
                    value={editUserData.department || ''}
                    onChange={(e) => setEditUserData({ ...editUserData, department: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Role Selector (if allowed) */}
              {currentUser.role === 'super_admin' && (
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Tingkatan Hak Akses (Role)</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['super_admin', 'admin', 'user', 'guest'] as UserRole[]).map((r) => {
                      const meta = ROLE_METADATA[r];
                      const isSelected = editUserData.role === r;

                      return (
                        <button
                          type="button"
                          key={r}
                          onClick={() => setEditUserData({ ...editUserData, role: r })}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            isSelected 
                              ? `${meta.badgeBorder} ${meta.badgeBg} ring-1 ring-blue-500` 
                              : 'bg-slate-950 border-slate-800 hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className={`text-[11px] font-bold ${meta.badgeText}`}>{meta.label}</span>
                            {isSelected && <Check size={12} className={meta.badgeText} />}
                          </div>
                          <span className="text-[9px] text-slate-400 block truncate mt-0.5">{meta.accessSummary}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Status Toggle */}
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Status Akun</label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="active"
                      checked={editUserData.status === 'active'}
                      onChange={() => setEditUserData({ ...editUserData, status: 'active' })}
                      className="accent-emerald-500"
                    />
                    <span>Aktif (Dapat Login)</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="suspended"
                      checked={editUserData.status === 'suspended'}
                      onChange={() => setEditUserData({ ...editUserData, status: 'suspended' })}
                      className="accent-rose-500"
                    />
                    <span>Ditangguhkan (Akses Diblokir)</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: DELETE CONFIRMATION */}
      {/* ========================================================================= */}
      {isDeleteModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-3 rounded-2xl bg-rose-500/10">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Konfirmasi Hapus Pengguna</h3>
                <p className="text-xs text-slate-400">Tindakan ini tidak dapat dibatalkan.</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
              Apakah Anda yakin ingin menghapus akun <strong className="text-white">{selectedUser.name}</strong> (<span className="font-mono text-rose-300">@{selectedUser.username}</span>) dengan level <strong className="text-white">{ROLE_METADATA[selectedUser.role].label}</strong>?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30 cursor-pointer"
              >
                Ya, Hapus Pengguna
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
