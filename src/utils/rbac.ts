import { UserRole, RolePermissions, AppUser } from '../types';

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  super_admin: {
    canManageUsers: true,
    canChangePasswords: true,
    canManageIntegrations: true,
    canAccessSecurityLogs: true,
    canSendMessages: true,
    canUseAIWorkspace: true,
    canManagePrompts: true,
    canManageFiles: true,
    canModifySystemSettings: true,
    readOnlyMode: false,
    maxDailyAIQueries: 99999
  },
  admin: {
    canManageUsers: true,
    canChangePasswords: true,
    canManageIntegrations: true,
    canAccessSecurityLogs: true,
    canSendMessages: true,
    canUseAIWorkspace: true,
    canManagePrompts: true,
    canManageFiles: true,
    canModifySystemSettings: false,
    readOnlyMode: false,
    maxDailyAIQueries: 1000
  },
  user: {
    canManageUsers: false,
    canChangePasswords: false,
    canManageIntegrations: false,
    canAccessSecurityLogs: false,
    canSendMessages: true,
    canUseAIWorkspace: true,
    canManagePrompts: true,
    canManageFiles: true,
    canModifySystemSettings: false,
    readOnlyMode: false,
    maxDailyAIQueries: 200
  },
  guest: {
    canManageUsers: false,
    canChangePasswords: false,
    canManageIntegrations: false,
    canAccessSecurityLogs: false,
    canSendMessages: false,
    canUseAIWorkspace: true,
    canManagePrompts: false,
    canManageFiles: false,
    canModifySystemSettings: false,
    readOnlyMode: true,
    maxDailyAIQueries: 15
  }
};

export interface RoleMetadata {
  role: UserRole;
  label: string;
  badgeLabel: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  description: string;
  accessSummary: string;
  securityLevel: string;
  colorHex: string;
}

export const ROLE_METADATA: Record<UserRole, RoleMetadata> = {
  super_admin: {
    role: 'super_admin',
    label: 'Super Admin',
    badgeLabel: 'Super Admin (Full Root)',
    badgeBg: 'bg-rose-500/10',
    badgeText: 'text-rose-400',
    badgeBorder: 'border-rose-500/30',
    description: 'Akses penuh tanpa batas ke seluruh modul sistem, manajemen kredensial semua tingkatan user, pengaturan enkripsi, integrasi API key, dan master audit logs.',
    accessSummary: 'Full Unrestricted System & Security Control',
    securityLevel: 'Tier 1 - Master Root Authority',
    colorHex: '#f43f5e'
  },
  admin: {
    role: 'admin',
    label: 'Administrator',
    badgeLabel: 'Admin (Operations)',
    badgeBg: 'bg-purple-500/10',
    badgeText: 'text-purple-400',
    badgeBorder: 'border-purple-500/30',
    description: 'Mengelola operasional harian, live chat, workspace AI multi-model, manajemen user level User & Guest (buat user & reset password), serta mengontrol integrasi channel.',
    accessSummary: 'Operational & User Administration Control',
    securityLevel: 'Tier 2 - Operational Admin Authority',
    colorHex: '#a855f7'
  },
  user: {
    role: 'user',
    label: 'Standard User',
    badgeLabel: 'User (Operator)',
    badgeBg: 'bg-blue-500/10',
    badgeText: 'text-blue-400',
    badgeBorder: 'border-blue-500/30',
    description: 'Operator reguler yang bertugas mengirim/membalas pesan di Unified Inbox, memanfaatkan AI Workspace & AI Compare, menggunakan Prompt Library, dan mengunggah dokumen.',
    accessSummary: 'Standard Inbox & AI Operator Access',
    securityLevel: 'Tier 3 - Operational Staff Authority',
    colorHex: '#3b82f6'
  },
  guest: {
    role: 'guest',
    label: 'Guest / Demo',
    badgeLabel: 'Guest (Read-Only)',
    badgeBg: 'bg-amber-500/10',
    badgeText: 'text-amber-400',
    badgeBorder: 'border-amber-500/30',
    description: 'Akses peninjauan terbatas (Read-Only). Dapat melihat ringkasan dashboard, membaca pesan, menjelajahi pustaka prompt, serta menguji AI Workspace dengan kuota terbatas.',
    accessSummary: 'Read-Only Preview & Limited AI Testing',
    securityLevel: 'Tier 4 - Restricted Public / Auditor',
    colorHex: '#f59e0b'
  }
};

export interface AccessMatrixRow {
  module: string;
  category: string;
  description: string;
  super_admin: boolean | string;
  admin: boolean | string;
  user: boolean | string;
  guest: boolean | string;
}

export const ACCESS_MATRIX: AccessMatrixRow[] = [
  {
    module: 'Dashboard & Statistik',
    category: 'Overview',
    description: 'Melihat ringkasan metrik volume pesan, status 9 integrasi, dan aktivitas AI',
    super_admin: true,
    admin: true,
    user: true,
    guest: true
  },
  {
    module: 'Unified Inbox (Membaca Pesan)',
    category: 'Communication',
    description: 'Melihat riwayat percakapan WhatsApp 1/2, Telegram Bot, dan Facebook Messenger',
    super_admin: true,
    admin: true,
    user: true,
    guest: true
  },
  {
    module: 'Live Messaging (Kirim Pesan Keluar)',
    category: 'Communication',
    description: 'Mengirim pesan balasan real-time ke kontak WhatsApp, Telegram, dan Messenger',
    super_admin: true,
    admin: true,
    user: true,
    guest: '❌ Terkunci (Read-Only)'
  },
  {
    module: 'AI Workspace & Reasoning',
    category: 'AI Engines',
    description: 'Interaksi langsung dengan Gemini 3.7 Flash, ChatGPT-4o, Claude 3.5, Dola, & Qwen',
    super_admin: 'Unlimited Kuota',
    admin: '1.000 Query/hari',
    user: '200 Query/hari',
    guest: '15 Query/hari'
  },
  {
    module: 'AI Multi-Compare Broadcast',
    category: 'AI Engines',
    description: 'Eksekusi broadcast 1 prompt ke 5 engine AI secara paralel',
    super_admin: true,
    admin: true,
    user: true,
    guest: 'Simulasi Terbatas'
  },
  {
    module: 'Prompt Template Library',
    category: 'Knowledge Base',
    description: 'Melihat, membuat, mengedit, dan menghapus template prompt profesional',
    super_admin: 'Full CRUD',
    admin: 'Full CRUD',
    user: 'Full CRUD',
    guest: 'Hanya Melihat'
  },
  {
    module: 'Files & Media Management',
    category: 'Assets',
    description: 'Mengunggah, mengunduh, dan menghapus dokumen/lampiran gambar PO/CCTV',
    super_admin: 'Full Access',
    admin: 'Full Access',
    user: 'Unggah & Unduh',
    guest: 'Hanya Unduh'
  },
  {
    module: 'Integrations Hub & API Keys',
    category: 'Integration',
    description: 'Menghubungkan/memutuskan channel dan mengonfigurasi secret key API',
    super_admin: 'Full Control',
    admin: 'Connect/Disconnect',
    user: '❌ Terkunci',
    guest: '❌ Terkunci'
  },
  {
    module: 'Security & Audit Logs',
    category: 'Security',
    description: 'Melihat rekam jejak audit (login, IP address, pengiriman pesan, perubahan setelan)',
    super_admin: 'Full Export & Logs',
    admin: 'View Audit Logs',
    user: '❌ Akses Ditolak',
    guest: '❌ Akses Ditolak'
  },
  {
    module: 'User Management (Kelola Pengguna)',
    category: 'Governance',
    description: 'Membuat user baru, mengubah profil & role, menghapus user',
    super_admin: 'Semua Tingkatan',
    admin: 'Level User & Guest',
    user: '❌ Akses Ditolak',
    guest: '❌ Akses Ditolak'
  },
  {
    module: 'Password Reset & Credential Setting',
    category: 'Governance',
    description: 'Mengubah dan mereset password login akun pengguna lain',
    super_admin: 'Semua Tingkatan',
    admin: 'User & Guest',
    user: 'Hanya Akun Sendiri',
    guest: '❌ Akses Ditolak'
  },
  {
    module: 'Workspace System Settings',
    category: 'Configuration',
    description: 'Mengubah preferensi sistem global, theme default, dan parameter server',
    super_admin: true,
    admin: 'Parsial',
    user: '❌ Akses Ditolak',
    guest: '❌ Akses Ditolak'
  }
];

export function hasPermission(role: UserRole, permission: keyof RolePermissions): boolean {
  return !!ROLE_PERMISSIONS[role]?.[permission];
}

export function canManageTargetUser(currentRole: UserRole, targetUser: AppUser): boolean {
  if (currentRole === 'super_admin') return true;
  if (currentRole === 'admin') {
    // Admin cannot edit or delete super_admin
    return targetUser.role === 'user' || targetUser.role === 'guest';
  }
  return false;
}

export function canEditRole(currentRole: UserRole, targetRole: UserRole): boolean {
  if (currentRole === 'super_admin') return true;
  if (currentRole === 'admin') {
    return targetRole === 'user' || targetRole === 'guest';
  }
  return false;
}

export function canDeleteUser(currentUser: AppUser, targetUser: AppUser, allUsers: AppUser[]): { allowed: boolean; reason?: string } {
  if (currentUser.id === targetUser.id) {
    return { allowed: false, reason: 'Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif.' };
  }
  
  if (targetUser.role === 'super_admin') {
    const superAdminCount = allUsers.filter(u => u.role === 'super_admin').length;
    if (superAdminCount <= 1) {
      return { allowed: false, reason: 'Sistem harus memiliki minimal satu Super Admin. Akun ini tidak dapat dihapus.' };
    }
    if (currentUser.role !== 'super_admin') {
      return { allowed: false, reason: 'Hanya Super Admin yang berhak menghapus akun Super Admin lain.' };
    }
  }

  if (currentUser.role === 'admin' && (targetUser.role === 'super_admin' || targetUser.role === 'admin')) {
    return { allowed: false, reason: 'Administrator tidak memiliki wewenang untuk menghapus sesama Admin atau Super Admin.' };
  }

  if (currentUser.role === 'user' || currentUser.role === 'guest') {
    return { allowed: false, reason: 'Akun Anda tidak memiliki izin untuk menghapus pengguna.' };
  }

  return { allowed: true };
}
