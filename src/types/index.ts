export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected';

export type UserRole = 'super_admin' | 'admin' | 'user' | 'guest';
export type UserStatus = 'active' | 'inactive' | 'suspended';

export interface RolePermissions {
  canManageUsers: boolean;
  canChangePasswords: boolean;
  canManageIntegrations: boolean;
  canAccessSecurityLogs: boolean;
  canSendMessages: boolean;
  canUseAIWorkspace: boolean;
  canManagePrompts: boolean;
  canManageFiles: boolean;
  canModifySystemSettings: boolean;
  readOnlyMode: boolean;
  maxDailyAIQueries: number;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  username: string;
  password?: string;
  role: UserRole;
  status: UserStatus;
  avatar?: string;
  department?: string;
  phone?: string;
  lastLogin: string;
  createdAt: string;
  twoFactorEnabled?: boolean;
  notes?: string;
}

export type PlatformId = 
  | 'whatsapp_1'
  | 'whatsapp_2'
  | 'telegram'
  | 'messenger'
  | 'chatgpt'
  | 'claude'
  | 'chatgpt_1'
  | 'chatgpt_2'
  | 'claude_1'
  | 'claude_2'
  | 'aistudio'
  | 'dola'
  | 'qwen';

export type PlatformType = 'whatsapp' | 'telegram' | 'messenger' | 'openai' | 'anthropic' | 'gemini' | 'dola' | 'qwen';

export interface IntegrationAccount {
  id: PlatformId;
  name: string;
  category: 'communication' | 'ai';
  platformType: PlatformType;
  accountLabel: string;
  status: ConnectionStatus;
  unreadCount?: number;
  iconType: 'whatsapp' | 'telegram' | 'messenger' | 'openai' | 'anthropic' | 'gemini' | 'dola' | 'qwen';
  color: string;
  details: {
    identifier?: string;
    model?: string;
    lastActive?: string;
    authMethod: 'QR' | 'BotToken' | 'OAuth' | 'APIKey' | 'Phone_BotToken' | 'PhoneNumber' | 'QR_Barcode' | 'PhoneNumber_Pairing' | 'OTP_Phone_Verified' | string;
    isMaskedSecret?: boolean;
    secretPreview?: string;
    connectedGmail?: string;
  };
}

export interface ConnectedGmailAccount {
  id: string;
  email: string;
  label: string;
  isDefault: boolean;
  avatar?: string;
  authStatus: 'connected' | 'needs_reauth' | 'syncing';
  connectedServices: string[];
  lastSynced: string;
}

export type MessageSender = 'me' | 'them' | 'system';

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'document' | 'audio' | 'video';
  url: string;
  size?: string;
  duration?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: MessageSender;
  text: string;
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
  platform: PlatformId;
  userId?: string;
  attachments?: Attachment[];
  replyTo?: {
    id: string;
    senderName: string;
    text: string;
  };
  isStarred?: boolean;
  isPinned?: boolean;
}

export interface Conversation {
  id: string;
  userId?: string;
  contactName: string;
  contactAvatar?: string;
  contactNumberOrHandle: string;
  platform: PlatformId;
  platformType: PlatformType;
  lastMessage: string;
  lastMessageTimestamp: string;
  unreadCount: number;
  priority: 'high' | 'medium' | 'low';
  onlineStatus: 'online' | 'offline' | 'away';
  isStarred?: boolean;
  isArchived?: boolean;
  tags: string[];
  notes?: string;
  verified?: boolean;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  provider: PlatformId;
  model: string;
  tokenUsage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  durationMs?: number;
  isError?: boolean;
  isFallback?: boolean;
  fallbackNote?: string;
}

export interface AIThread {
  id: string;
  userId?: string;
  provider: PlatformId;
  title: string;
  model: string;
  systemPrompt?: string;
  temperature?: number;
  messages: AIMessage[];
  updatedAt: string;
}

export interface AICompareResult {
  provider: PlatformId;
  providerName: string;
  model: string;
  status: 'idle' | 'loading' | 'success' | 'error';
  text: string;
  durationMs?: number;
  tokens?: number;
  isFavorite?: boolean;
  isChosenFinal?: boolean;
  isFallback?: boolean;
  fallbackNote?: string;
  error?: string;
}

export interface PromptTemplate {
  id: string;
  title: string;
  category: 'Technical' | 'CCTV & Solar' | 'Network' | 'Programming' | 'Management' | 'Office' | 'Marketing' | 'Writing' | 'Translation' | 'General AI';
  content: string;
  description: string;
  tags: string[];
  isFavorite: boolean;
  usageCount: number;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: 'LOGIN' | 'LOGOUT' | 'CONNECT_INTEGRATION' | 'DISCONNECT_INTEGRATION' | 'SEND_MESSAGE' | 'AI_REQUEST' | 'CHANGE_SETTINGS' | 'DELETE_MESSAGE' | 'CREATE_USER' | 'UPDATE_USER' | 'DELETE_USER' | 'RESET_PASSWORD' | 'CHANGE_ROLE' | 'SWITCH_USER';
  actor: string;
  details: string;
  ipAddress: string;
  timestamp: string;
  status: 'SUCCESS' | 'WARNING' | 'FAILED';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
  platform?: PlatformId;
  link?: string;
}
