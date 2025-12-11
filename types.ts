
export interface User {
  id: string;
  username: string;
  displayName: string; // The visible name (Nickname)
  avatar?: string; // Base64 or URL
  status?: 'online' | 'offline' | 'typing';
  bio?: string; // Profile description
  blockedUsers?: string[]; // IDs of blocked users
}

export type MessageType = 'text' | 'image' | 'voice' | 'system' | 'file' | 'sticker';

export interface Message {
  id: string;
  senderId: string;
  content: string; // Text content or Base64 for media
  type: MessageType;
  timestamp: number;
  encrypted: boolean;
  fileName?: string; // Name of the file if type is 'file' or 'image'
}

export interface ChatSession {
  id: string;
  participant: User; // For groups, this is the Group Profile
  lastMessage?: Message;
  unreadCount: number;
  folderId?: string; // 'all', 'work', 'personal' etc.
  pinned?: boolean;
  isGroup?: boolean;
  members?: User[];
  customName?: string; // Local override for the contact name
}

export interface Folder {
  id: string;
  name: string;
  icon?: string;
}

export type CallStatus = 'idle' | 'outgoing' | 'incoming' | 'connected' | 'ended';
export type CallType = 'audio' | 'video';

export interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  chatId: string;
}

export interface ToastNotification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export enum AppState {
  LOGIN,
  REGISTER,
  CHAT
}