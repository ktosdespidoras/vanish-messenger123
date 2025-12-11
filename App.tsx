
import React, { useState, useEffect, useRef } from 'react';
import { User, Message, AppState, MessageType, ChatSession, Folder, CallStatus, CallType, ContextMenuState, ToastNotification } from './types';
import { getVanishAIResponse } from './services/geminiService';
import { encryptMessage, decryptMessage } from './services/crypto';
import { db, CallSession } from './services/db';
import { supabase } from './services/supabaseClient';
import { 
  Mic, Send, Paperclip, Smile, MoreVertical, Phone, Video, 
  Search, Menu, X, Plus, LogOut, Check, User as UserIcon, 
  FolderPlus, ArrowLeft, Trash2, File as FileIcon, Download,
  Eye, EyeOff, Sticker, Palette, Layout, Shield, Monitor, ZoomIn, Info, Droplets
} from 'lucide-react';
import { Settings as SettingsIcon } from 'lucide-react';

// --- Assets & Constants ---

const THEMES = {
  ocean: {
    name: 'Ocean',
    bg: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop', // Abstract Blue Liquid
    accent: 'from-blue-500 to-cyan-400',
    btn: 'bg-blue-600 hover:bg-blue-500',
    panel: 'bg-slate-900/40'
  },
  midnight: {
    name: 'Midnight',
    bg: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=2560&auto=format&fit=crop', // Abstract Purple Liquid
    accent: 'from-indigo-500 to-purple-500',
    btn: 'bg-indigo-600 hover:bg-indigo-500',
    panel: 'bg-[#1e1a2e]/60'
  },
  forest: {
    name: 'Forest',
    bg: 'https://images.unsplash.com/photo-1618588507085-c79565432917?q=80&w=2560&auto=format&fit=crop', // Abstract Emerald/Black
    accent: 'from-emerald-500 to-teal-400',
    btn: 'bg-emerald-600 hover:bg-emerald-500',
    panel: 'bg-green-950/50'
  },
  sunset: {
    name: 'Sunset',
    bg: 'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?q=80&w=2560&auto=format&fit=crop', // Reliable Vibrant Sunset
    accent: 'from-orange-500 to-pink-500',
    btn: 'bg-rose-600 hover:bg-rose-500',
    panel: 'bg-slate-900/50'
  },
  cyber: {
    name: 'Cyber',
    bg: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2560&auto=format&fit=crop', // Cyberpunk City/Neon
    accent: 'from-fuchsia-500 to-cyan-500',
    btn: 'bg-fuchsia-600 hover:bg-fuchsia-500',
    panel: 'bg-black/60'
  },
  royal: {
    name: 'Royal',
    bg: 'https://images.unsplash.com/photo-1604871000636-074fa5117945?q=80&w=2560&auto=format&fit=crop', // Abstract Gold/Dark
    accent: 'from-amber-400 to-yellow-600',
    btn: 'bg-amber-600 hover:bg-amber-500',
    panel: 'bg-slate-900/60'
  },
  matrix: {
    name: 'Matrix',
    bg: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2560&auto=format&fit=crop', // Digital Code
    accent: 'from-green-500 to-emerald-400',
    btn: 'bg-green-600 hover:bg-green-500',
    panel: 'bg-black/80'
  }
};

const STICKERS = [
  { id: 'ghost_hi', name: 'Hi' },
  { id: 'ghost_love', name: 'Love' },
  { id: 'ghost_cool', name: 'Cool' },
  { id: 'ghost_shock', name: 'Shock' },
  { id: 'ghost_sad', name: 'Sad' },
  { id: 'ghost_angry', name: 'Angry' },
  { id: 'ghost_laugh', name: 'Laugh' },
  { id: 'ghost_sleep', name: 'Sleep' },
  { id: 'ghost_party', name: 'Party' },
];

// --- Components ---

const GhostSticker = ({ id, className = "w-24 h-24" }: { id: string, className?: string }) => {
  const type = id.replace('ghost_', '');

  return (
    <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
       <defs>
        <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
       </defs>
       
       {/* Ghost Body */}
       <path d="M50 10 C 25 10, 10 35, 10 55 V 80 C 10 90, 20 95, 25 90 L 33 82 L 41 90 L 50 82 L 58 90 L 66 82 L 75 90 C 80 95, 90 90, 90 80 V 55 C 90 35, 75 10, 50 10 Z" fill="url(#bodyGrad)" filter="url(#glow)" />

       {/* Faces */}
       {type === 'hi' && (
           <g>
               <path d="M35 45 Q 40 40 45 45" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
               <path d="M55 45 Q 60 40 65 45" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
               <path d="M40 55 Q 50 65 60 55" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
               {/* Hand */}
               <path d="M85 55 Q 95 40 85 30" stroke="#FBBF24" strokeWidth="4" strokeLinecap="round" />
               <circle cx="85" cy="30" r="5" fill="#FBBF24" />
           </g>
       )}

       {type === 'love' && (
           <g>
               <path d="M30 40 C 30 30, 45 30, 45 45 L 30 60 L 15 45 C 15 30, 30 30, 30 40 Z" fill="#EF4444" />
               <path d="M70 40 C 70 30, 85 30, 85 45 L 70 60 L 55 45 C 55 30, 70 30, 70 40 Z" fill="#EF4444" />
               <path d="M45 65 Q 50 70 55 65" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
           </g>
       )}
       
       {type === 'cool' && (
           <g>
               <path d="M25 40 H 75 V 50 C 75 60 65 60 65 50 V 45 H 35 V 50 C 35 60 25 60 25 50 V 40 Z" fill="#1E293B" />
               <line x1="20" y1="42" x2="80" y2="42" stroke="#1E293B" strokeWidth="2" />
               <path d="M40 65 Q 50 65 60 60" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
           </g>
       )}

       {type === 'shock' && (
           <g>
               <circle cx="35" cy="40" r="4" fill="#1E293B" />
               <circle cx="65" cy="40" r="4" fill="#1E293B" />
               <ellipse cx="50" cy="60" rx="8" ry="12" fill="#1E293B" />
               <circle cx="25" cy="60" r="8" fill="#A78BFA" opacity="0.8" />
               <circle cx="75" cy="60" r="8" fill="#A78BFA" opacity="0.8" />
           </g>
       )}

       {type === 'sad' && (
           <g>
               <path d="M30 45 Q 35 40 40 45" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
               <path d="M60 45 Q 65 40 70 45" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
               <path d="M35 50 V 70" stroke="#60A5FA" strokeWidth="2" strokeDasharray="4 4" />
               <path d="M65 50 V 70" stroke="#60A5FA" strokeWidth="2" strokeDasharray="4 4" />
               <path d="M40 65 Q 50 55 60 65" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
           </g>
       )}

        {type === 'angry' && (
           <g>
               <path d="M30 35 L 45 45" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
               <path d="M70 35 L 55 45" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
               <circle cx="38" cy="50" r="3" fill="#1E293B" />
               <circle cx="62" cy="50" r="3" fill="#1E293B" />
               <rect x="40" y="60" width="20" height="8" rx="2" stroke="#1E293B" strokeWidth="2" fill="none" />
               <line x1="40" y1="64" x2="60" y2="64" stroke="#1E293B" strokeWidth="1" />
               <path d="M80 30 Q 85 20 80 10" stroke="#EF4444" strokeWidth="3" />
           </g>
       )}

       {type === 'laugh' && (
           <g>
               <path d="M30 40 L 40 50 L 30 60" stroke="#1E293B" strokeWidth="3" fill="none" />
               <path d="M70 40 L 60 50 L 70 60" stroke="#1E293B" strokeWidth="3" fill="none" />
               <path d="M35 70 Q 50 90 65 70 Z" fill="#1E293B" />
               <circle cx="80" cy="50" r="3" fill="#60A5FA" />
           </g>
       )}

       {type === 'sleep' && (
           <g>
               <path d="M30 50 H 45" stroke="#1E293B" strokeWidth="3" />
               <path d="M55 50 H 70" stroke="#1E293B" strokeWidth="3" />
               <circle cx="50" cy="65" r="3" stroke="#1E293B" strokeWidth="2" fill="none" />
               <path d="M75 30 L 85 30 L 75 40 L 85 40" stroke="#1E293B" strokeWidth="2" fill="none" />
               <path d="M85 15 L 95 15 L 85 25 L 95 25" stroke="#1E293B" strokeWidth="2" fill="none" />
           </g>
       )}

       {type === 'party' && (
           <g>
               <path d="M30 35 L 50 5 L 70 35 Z" fill="#FBBF24" stroke="#1E293B" strokeWidth="2" />
               <path d="M35 50 Q 40 45 45 50" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
               <path d="M55 50 Q 60 45 65 50" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
               <circle cx="50" cy="60" r="3" fill="#1E293B" />
               <path d="M50 60 L 80 70 L 85 60" stroke="#EF4444" strokeWidth="3" fill="none" />
               <circle cx="20" cy="20" r="2" fill="#F472B6" />
               <circle cx="80" cy="20" r="2" fill="#34D399" />
           </g>
       )}
    </svg>
  );
};

const Toast: React.FC<{ notification: ToastNotification, onClose: () => void }> = ({ notification, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bg = notification.type === 'error' ? 'bg-red-500/90' : notification.type === 'success' ? 'bg-green-500/90' : 'bg-blue-500/90';

  return (
    <div className={`fixed top-5 right-5 z-50 ${bg} text-white px-4 py-3 rounded-xl shadow-lg backdrop-blur-md flex items-center gap-3 animate-slide-in-left max-w-[90vw]`}>
      <span className="text-sm font-medium truncate">{notification.message}</span>
      <button onClick={onClose}><X size={16} /></button>
    </div>
  );
};

const UserAvatar = ({ username, src, size = 'md' }: { username: string, src?: string, size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' }) => {
  const s = size === '2xl' ? 'w-32 h-32 text-4xl' : size === 'xl' ? 'w-24 h-24 text-3xl' : size === 'lg' ? 'w-16 h-16 text-xl' : size === 'md' ? 'w-10 h-10 text-sm' : 'w-8 h-8 text-xs';
  
  if (username === 'Vanish AI') {
      return (
         <div className={`${s} rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg border border-white/10 shrink-0`}>
             <svg width="60%" height="60%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white">
                <path d="M12 4C7.58172 4 4 7.58172 4 12V20C4 20.5523 4.44772 21 5 21C5.26522 21 5.51957 20.8946 5.70711 20.7071L7.29289 19.1213C7.68342 18.7308 8.31658 18.7308 8.70711 19.1213L10.2929 20.7071C10.6834 21.0976 11.3166 21.0976 11.7071 20.7071L13.2929 19.1213C13.6834 18.7308 14.3166 18.7308 14.7071 19.1213L16.2929 20.7071C16.6834 21.0976 17.3166 21.0976 17.7071 20.7071L19.2929 19.1213C19.4804 18.9339 19.7348 18.8284 20 18.8284C20.5523 18.8284 21 19.2761 21 19.8284V12C21 7.58172 17.4183 4 12 4Z" fill="currentColor"/>
                <circle cx="9" cy="11" r="1.5" fill="#0F172A" fillOpacity="0.4"/>
                <circle cx="15" cy="11" r="1.5" fill="#0F172A" fillOpacity="0.4"/>
             </svg>
         </div>
      );
  }

  const getGradient = (name: string) => {
    const colors = [
      ['from-blue-400 to-cyan-300', 'from-indigo-400 to-purple-300'],
      ['from-emerald-400 to-teal-300', 'from-rose-400 to-orange-300'],
      ['from-violet-400 to-fuchsia-300', 'from-sky-400 to-indigo-300']
    ];
    const index = name.charCodeAt(0) % colors.length;
    const subIndex = name.length % 2;
    return colors[index][subIndex];
  };

  if (src) {
    return <img src={src} alt={username} className={`${s} rounded-full object-cover border-2 border-white/10 shadow-sm shrink-0`} />;
  }

  return (
    <div className={`${s} rounded-full bg-gradient-to-br ${getGradient(username)} flex items-center justify-center text-white font-bold shadow-inner border border-white/10 uppercase shrink-0`}>
      {username.substring(0, 2)}
    </div>
  );
};

const VanishLogo = ({ accent }: { accent?: string }) => (
  <div className="relative group cursor-pointer shrink-0">
    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${accent || 'from-blue-500 to-indigo-600'} flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-all duration-300 group-hover:scale-105`}>
       <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white drop-shadow-md group-hover:-translate-y-0.5 transition-transform duration-500">
        <path d="M12 4C7.58172 4 4 7.58172 4 12V20C4 20.5523 4.44772 21 5 21C5.26522 21 5.51957 20.8946 5.70711 20.7071L7.29289 19.1213C7.68342 18.7308 8.31658 18.7308 8.70711 19.1213L10.2929 20.7071C10.6834 21.0976 11.3166 21.0976 11.7071 20.7071L13.2929 19.1213C13.6834 18.7308 14.3166 18.7308 14.7071 19.1213L16.2929 20.7071C16.6834 21.0976 17.3166 21.0976 17.7071 20.7071L19.2929 19.1213C19.4804 18.9339 19.7348 18.8284 20 18.8284C20.5523 18.8284 21 19.2761 21 19.8284V12C21 7.58172 17.4183 4 12 4Z" fill="currentColor"/>
        <circle cx="9" cy="11" r="1.5" fill="#0F172A" fillOpacity="0.4"/>
        <circle cx="15" cy="11" r="1.5" fill="#0F172A" fillOpacity="0.4"/>
       </svg>
    </div>
  </div>
);

const getMessagePreview = (msg: Message) => {
  if (msg.type === 'text') return decryptMessage(msg.content);
  if (msg.type === 'image') return 'Image';
  if (msg.type === 'voice') return 'Voice message';
  if (msg.type === 'file') return 'File';
  if (msg.type === 'sticker') return 'Sticker';
  return 'Message';
};

export default function App() {
  // --- State ---
  
  // Settings
  const [theme, setTheme] = useState<keyof typeof THEMES>(() => (localStorage.getItem('vanish_theme') as any) || 'ocean');
  const [transparency, setTransparency] = useState(() => parseInt(localStorage.getItem('vanish_transparency') || '40'));
  const [backgroundBlur, setBackgroundBlur] = useState(() => parseInt(localStorage.getItem('vanish_blur') || '0'));
  const [customBackground, setCustomBackground] = useState<string | null>(() => localStorage.getItem('vanish_bg'));
  const [liquidGlass, setLiquidGlass] = useState(() => JSON.parse(localStorage.getItem('vanish_liquid') || 'false'));
  const [backgroundZoom, setBackgroundZoom] = useState(() => parseInt(localStorage.getItem('vanish_zoom') || '100'));
  const [sidebarPosition, setSidebarPosition] = useState<'left' | 'right'>(() => (localStorage.getItem('vanish_sidebar') as any) || 'left');
  const [compactMode, setCompactMode] = useState(false);

  const [appState, setAppState] = useState<AppState>(AppState.LOGIN);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  
  const [activeFolder, setActiveFolder] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Auth State
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authDisplayName, setAuthDisplayName] = useState('');
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Features
  const [folders, setFolders] = useState<Folder[]>([{ id: 'all', name: 'All' }]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Chat Menu
  const [showChatMenu, setShowChatMenu] = useState(false);
  const [isMainMenuOpen, setIsMainMenuOpen] = useState(false);

  // Menu Refs
  const mainMenuRef = useRef<HTMLDivElement>(null);
  const chatMenuRef = useRef<HTMLDivElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  // Call State
  const [callStatus, setCallStatus] = useState<CallStatus>('idle');
  const [activeCall, setActiveCall] = useState<CallSession | null>(null);
  // Refs to track call state inside closures
  const activeCallRef = useRef<CallSession | null>(null);
  const callStatusRef = useRef<CallStatus>('idle');
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const signalingChannelRef = useRef<any>(null);

  // Context Menu & Renaming
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({ visible: false, x: 0, y: 0, chatId: '' });
  const [contactNicknames, setContactNicknames] = useState<Record<string, string>>({}); 
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [renameTargetId, setRenameTargetId] = useState<string | null>(null);
  const [renameContactName, setRenameContactName] = useState('');
  
  const [isContactProfileOpen, setIsContactProfileOpen] = useState(false);
  const [activeContactProfile, setActiveContactProfile] = useState<User | null>(null);

  // Modals
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [editProfileData, setEditProfileData] = useState({ displayName: '', username: '', bio: '' });
  
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedGroupMembers, setSelectedGroupMembers] = useState<string[]>([]);
  
  // Settings
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'appearance' | 'interface' | 'privacy'>('appearance');
  
  const [privacyShowEmail, setPrivacyShowEmail] = useState(false);
  const [privacyShowPhone, setPrivacyShowPhone] = useState(false);

  // Search & Typing
  const [globalSearchResults, setGlobalSearchResults] = useState<User[]>([]);
  const [typingUsers, setTypingUsers] = useState<{[chatId: string]: string[]}>({});
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const lastTypingSentRef = useRef<number>(0);

  // Sent Message Deduplication Cache
  const sentMessagesRef = useRef<Set<string>>(new Set());

  // Notifications
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);

  // Realtime Refs
  const messagesSubscriptionRef = useRef<any>(null);
  const callsSubscriptionRef = useRef<any>(null);
  const typingSubscriptionRef = useRef<any>(null);
  const presenceSubscriptionRef = useRef<any>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeChatIdRef = useRef<string | null>(null);

  // --- Helpers ---

  const addNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, message, type }]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const isUserOnline = (userId: string) => {
      return userId === 'vanish_ai' || onlineUsers.has(userId) || userId === currentUser?.id;
  };

  // --- Effects ---

  // Sync refs
  useEffect(() => { activeCallRef.current = activeCall; }, [activeCall]);
  useEffect(() => { callStatusRef.current = callStatus; }, [callStatus]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mainMenuRef.current && !mainMenuRef.current.contains(event.target as Node)) {
        setIsMainMenuOpen(false);
      }
      if (chatMenuRef.current && !chatMenuRef.current.contains(event.target as Node)) {
        setShowChatMenu(false);
      }
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
         setShowEmojiPicker(false);
         setShowStickerPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const savedNicknames = localStorage.getItem('vanish_contact_nicknames');
    if (savedNicknames) setContactNicknames(JSON.parse(savedNicknames));
  }, []);

  useEffect(() => {
    localStorage.setItem('vanish_theme', theme);
    localStorage.setItem('vanish_liquid', JSON.stringify(liquidGlass));
    localStorage.setItem('vanish_sidebar', sidebarPosition);
    localStorage.setItem('vanish_transparency', transparency.toString());
    localStorage.setItem('vanish_blur', backgroundBlur.toString());
    localStorage.setItem('vanish_zoom', backgroundZoom.toString());
    if(customBackground) localStorage.setItem('vanish_bg', customBackground);
  }, [theme, liquidGlass, sidebarPosition, transparency, backgroundBlur, customBackground, backgroundZoom]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, typingUsers, activeChatId]);

  useEffect(() => {
      activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  useEffect(() => {
    const checkSession = async () => {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
             const user = await db.getUserById(data.session.user.id);
             if (user) {
                 setCurrentUser(user);
                 setAppState(AppState.CHAT);
             }
        }
    };
    checkSession();
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadChats();
    }
  }, [currentUser, contactNicknames]);

  // Realtime Subscriptions
  useEffect(() => {
    if (!currentUser) return;

    const channel = supabase.channel('public:messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, async (payload) => {
        const newMsg = payload.new;
        if (newMsg.receiver_id === currentUser.id || newMsg.sender_id === currentUser.id) {
            if (newMsg.receiver_id === 'vanish_ai' || newMsg.sender_id === 'vanish_ai') return;

            // Message from ME
            if (newMsg.sender_id === currentUser.id) {
                // STRICT DEDUPLICATION
                if (sentMessagesRef.current.has(newMsg.content)) {
                    sentMessagesRef.current.delete(newMsg.content);
                    return; 
                }
            }

            const formattedMsg: Message = {
                id: newMsg.id.toString(),
                senderId: newMsg.sender_id,
                content: newMsg.content,
                type: newMsg.type,
                timestamp: new Date(newMsg.created_at).getTime(),
                encrypted: true,
                fileName: newMsg.type === 'file' || newMsg.type === 'image' ? 'Attachment' : undefined
            };
            
            const partnerId = newMsg.sender_id === currentUser.id ? newMsg.receiver_id : newMsg.sender_id;
            const convId = db.getConversationId(currentUser.id, partnerId);
            
            setChats(prevChats => {
                const chatIndex = prevChats.findIndex(c => c.id === convId);
                if (chatIndex > -1) {
                    const updatedChats = [...prevChats];
                    updatedChats[chatIndex] = { ...updatedChats[chatIndex], lastMessage: formattedMsg };
                    return [updatedChats[chatIndex], ...updatedChats.filter(c => c.id !== convId)];
                } else {
                    loadChats(); 
                    return prevChats;
                }
            });
            
            setMessages(prev => {
               if (activeChatIdRef.current === convId) {
                   if (prev.some(m => m.id === formattedMsg.id)) return prev;
                   return [...prev, formattedMsg];
               }
               return prev;
            });
        }
      })
      .subscribe();
      messagesSubscriptionRef.current = channel;

    // Calls - Fixed with Refs
    const callChannel = supabase.channel('public:calls')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'calls' }, (payload) => {
          const call = payload.new;
          if (call.receiver_id === currentUser.id && call.status === 'ringing') {
              const incomingCall: CallSession = {
                  id: call.id,
                  callerId: call.caller_id,
                  receiverId: call.receiver_id,
                  type: call.type,
                  status: 'ringing',
                  timestamp: call.timestamp
              };
              setActiveCall(incomingCall);
              setCallStatus('incoming');
              addNotification("Incoming Call...", 'info');
          }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'calls' }, (payload) => {
          const call = payload.new;
           if (activeCallRef.current && activeCallRef.current.id === call.id) {
               if (call.status === 'ended') {
                   addNotification("Call Ended", 'info');
                   cleanupCall();
               } else if (call.status === 'connected' && callStatusRef.current === 'outgoing') {
                   setCallStatus('connected');
                   initializeWebRTC(true, call.id); // Caller initializes WebRTC
               }
           }
      })
      .subscribe();
      callsSubscriptionRef.current = callChannel;

    // Typing
    const typingChannel = supabase.channel('realtime_vanish_typing')
        .on('broadcast', { event: 'typing' }, (payload) => {
            const { userId, chatId, isTyping } = payload.payload;
            if (userId !== currentUser.id) {
                setTypingUsers(prev => {
                    const currentTypers = prev[chatId] || [];
                    if (isTyping) {
                        return { ...prev, [chatId]: [...new Set([...currentTypers, userId])] };
                    } else {
                        return { ...prev, [chatId]: currentTypers.filter(id => id !== userId) };
                    }
                });
            }
        })
        .subscribe();
    typingSubscriptionRef.current = typingChannel;

    // Presence
    const presenceChannel = supabase.channel('global_presence', {
        config: { presence: { key: currentUser.id } },
    });
    presenceChannel
        .on('presence', { event: 'sync' }, () => {
            const newState = presenceChannel.presenceState();
            const onlineIds = new Set<string>();
            for (const id in newState) onlineIds.add(id);
            setOnlineUsers(onlineIds);
        })
        .subscribe(async (status) => {
            if (status === 'SUBSCRIBED') await presenceChannel.track({ online_at: new Date().toISOString() });
        });
    presenceSubscriptionRef.current = presenceChannel;

    const handleTabClose = async () => {
        await db.updateUserStatus(currentUser.id, 'offline');
        if (presenceChannel) await presenceChannel.untrack();
    };
    window.addEventListener('beforeunload', handleTabClose);

    return () => {
        window.removeEventListener('beforeunload', handleTabClose);
        supabase.removeChannel(messagesSubscriptionRef.current);
        supabase.removeChannel(callsSubscriptionRef.current);
        supabase.removeChannel(typingSubscriptionRef.current);
        supabase.removeChannel(presenceSubscriptionRef.current);
    };
  }, [currentUser]);

  // --- Actions ---

  const loadChats = async () => {
    if (!currentUser) return;
    const userChats = await db.getUserChats(currentUser.id);
    const loadedChats = await Promise.all(userChats.map(async (c) => {
       let partner = await db.getUserById(c.partnerId);
       if (!partner) partner = { id: c.partnerId, username: 'Unknown User', displayName: 'Deleted User' } as User;
       const convId = db.getConversationId(currentUser.id, c.partnerId);
       const customName = contactNicknames[c.partnerId];
       return {
         id: convId,
         participant: partner,
         unreadCount: 0,
         lastMessage: c.messages[c.messages.length - 1],
         folderId: 'all',
         customName: customName
       } as ChatSession;
    }));

    if (!loadedChats.find(c => c.participant.id === 'vanish_ai')) {
        const aiUser: User = { id: 'vanish_ai', username: 'Vanish AI', displayName: 'Vanish AI', status: 'online' };
        loadedChats.unshift({
            id: 'chat::vanish_ai',
            participant: aiUser,
            unreadCount: 0,
            lastMessage: { id: '0', senderId: 'vanish_ai', content: encryptMessage("Привет! 👻 Чем могу помочь сегодня?"), type: 'text', timestamp: Date.now(), encrypted: true },
            folderId: 'all'
        });
    }
    setChats(loadedChats);
  };

  const handleUpdateProfile = async () => {
      if (!currentUser) return;
      const res = await db.updateProfile(currentUser.id, editProfileData);
      if (res.success) {
          setCurrentUser(prev => prev ? ({ ...prev, ...editProfileData }) : null);
          addNotification("Profile updated!", 'success');
          setIsProfileModalOpen(false);
      } else {
          addNotification("Failed to update profile. Username might be taken.", 'error');
      }
  };

  const handleRenameContact = () => {
      if (!renameTargetId || !renameContactName.trim()) return;
      const chat = chats.find(c => c.id === renameTargetId);
      if (!chat) return;
      const partnerId = chat.participant.id;
      const newNicknames = { ...contactNicknames, [partnerId]: renameContactName };
      setContactNicknames(newNicknames);
      localStorage.setItem('vanish_contact_nicknames', JSON.stringify(newNicknames));
      setChats(prev => prev.map(c => c.id === renameTargetId ? { ...c, customName: renameContactName } : c));
      setIsRenameModalOpen(false);
      setIsContactProfileOpen(false);
      addNotification("Contact renamed locally", 'success');
  };

  const openRenameModal = (chatId: string) => {
      setRenameTargetId(chatId);
      setRenameContactName('');
      setIsRenameModalOpen(true);
  };

  const openContactInfo = (user: User, chatId: string) => {
      if (user.id === 'vanish_ai') return;
      setActiveContactProfile(user);
      setRenameTargetId(chatId);
      setIsContactProfileOpen(true);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (authEmail.includes(' ') || !authEmail.includes('@')) {
        setAuthError("Please enter a valid email address.");
        return;
    }
    const res = await db.loginUser(authEmail.trim().toLowerCase(), authPassword);
    if (res.success && res.user) {
      setCurrentUser(res.user);
      setAppState(AppState.CHAT);
      addNotification("Welcome back!", 'success');
    } else {
      setAuthError(res.error || 'Login failed');
      addNotification(res.error || 'Login failed', 'error');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const usernameRegex = /^[a-zA-Z0-9_]{3,16}$/;
    if (!usernameRegex.test(authUsername)) {
      setAuthError("Username must be 3-16 chars, alphanumeric.");
      return;
    }
    if (authEmail.includes(' ') || !authEmail.includes('@')) {
        setAuthError("Please enter a valid email address.");
        return;
    }
    const res = await db.registerUser(authEmail.trim().toLowerCase(), authUsername, authDisplayName || authUsername, authPassword);
    if (res.success && res.user) {
      setCurrentUser(res.user);
      setAppState(AppState.CHAT);
      addNotification("Account created successfully!", 'success');
    } else {
      if (res.error?.includes("confirm")) setAuthError("Supabase requires Email Confirmation. Please disable it.");
      else if (res.error?.includes("duplicate key")) setAuthError("Username or Email already taken.");
      else setAuthError(res.error || 'Registration failed');
      addNotification("Registration failed", 'error');
    }
  };

  const handleLogout = async () => {
    if (currentUser) {
        await db.updateUserStatus(currentUser.id, 'offline');
    }
    await supabase.auth.signOut();
    setAppState(AppState.LOGIN);
    setCurrentUser(null);
    setChats([]);
    setMessages([]);
    setActiveChatId(null);
    setIsMainMenuOpen(false);
    setIsSettingsModalOpen(false);
  };

  const sendMessage = async (type: MessageType = 'text', content: string = inputMessage, fileName?: string) => {
    if (!content.trim() && !isRecording && !activeChatId) return;
    if (!activeChatId || !currentUser) return;
    const activeChat = chats.find(c => c.id === activeChatId);
    if (!activeChat) return;

    const encryptedContent = encryptMessage(content);
    
    // Add to Cache to prevent Realtime duplication
    sentMessagesRef.current.add(encryptedContent);

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      content: encryptedContent,
      type: type,
      timestamp: Date.now(),
      encrypted: true,
      fileName: fileName
    };
    setMessages(prev => [...prev, newMessage]);
    if (type === 'text') setInputMessage('');
    handleTyping(false);
    setShowStickerPicker(false);
    setShowEmojiPicker(false);

    if (activeChat.participant.id === 'vanish_ai') {
        const history = [...messages, newMessage];
        const aiText = await getVanishAIResponse(history);
        const aiMsg: Message = { id: (Date.now() + 1).toString(), senderId: 'vanish_ai', content: encryptMessage(aiText), type: 'text', timestamp: Date.now(), encrypted: true };
        setMessages(prev => [...prev, aiMsg]);
        return;
    }
    await db.saveMessage(newMessage, activeChat.participant.id);
    setChats(prev => prev.map(c => c.id === activeChatId ? { ...c, lastMessage: newMessage } : c));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) { addNotification("File too large (Max 5MB)", 'error'); return; }
      const reader = new FileReader();
      reader.onload = async (ev) => {
          const base64 = ev.target?.result as string;
          const isImage = file.type.startsWith('image/');
          const type: MessageType = isImage ? 'image' : 'file';
          sendMessage(type, base64, file.name);
      };
      reader.readAsDataURL(file);
  };

  const handleTyping = async (isTyping: boolean) => {
      if (!activeChatId || !currentUser || activeChatId === 'chat::vanish_ai') return;
      const now = Date.now();
      if (isTyping && now - lastTypingSentRef.current < 3000) return;
      if (isTyping) lastTypingSentRef.current = now;
      
      if (typingSubscriptionRef.current) {
          await typingSubscriptionRef.current.send({
              type: 'broadcast',
              event: 'typing',
              payload: { userId: currentUser.id, chatId: activeChatId, isTyping }
          });
      }
  };

  const openChat = async (chatId: string) => {
    setActiveChatId(chatId);
    const chat = chats.find(c => c.id === chatId);
    if (!chat || !currentUser) return;
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, unreadCount: 0 } : c));
    if (chat.participant.id === 'vanish_ai') {
        setMessages([chat.lastMessage!]);
    } else {
        const msgs = await db.getUserChats(currentUser.id);
        const thisChatMsgs = msgs.find(m => db.getConversationId(currentUser.id, m.partnerId) === chatId);
        setMessages(thisChatMsgs ? thisChatMsgs.messages : []);
    }
    setTimeout(scrollToBottom, 100);
  };

  const handleClearChat = async () => {
      if (!activeChatId) return;
      await db.clearChat(activeChatId);
      setMessages([]);
      addNotification("Chat cleared", 'success');
      setShowChatMenu(false);
  };

  const handleBlockUser = async () => {
      if (!currentUser || !activeChatId) return;
      const chat = chats.find(c => c.id === activeChatId);
      if (!chat || chat.participant.id === 'vanish_ai') { addNotification("Cannot block this user.", 'error'); return; }
      try {
          const isBlocking = await db.toggleBlockUser(currentUser.id, chat.participant.id);
          const updatedBlocked = isBlocking ? [...(currentUser.blockedUsers || []), chat.participant.id] : (currentUser.blockedUsers || []).filter(id => id !== chat.participant.id);
          setCurrentUser({ ...currentUser, blockedUsers: updatedBlocked });
          addNotification(isBlocking ? "User blocked" : "User unblocked", 'info');
      } catch (e) { addNotification("Failed to block user. Check DB permissions.", 'error'); }
      setShowChatMenu(false);
  };

  const startCall = async (type: CallType) => {
      if (!activeChatId || !currentUser) return;
      const chat = chats.find(c => c.id === activeChatId);
      if (!chat || chat.participant.id === 'vanish_ai') { addNotification("Cannot call AI.", 'error'); return; }
      setCallStatus('outgoing');
      try {
          const res = await db.initiateCall(currentUser.id, chat.participant.id, type);
          if (res.success && res.call) {
              setActiveCall(res.call);
          } else { 
              setCallStatus('idle'); 
              addNotification(res.error || "Call failed", 'error'); 
          }
      } catch (e) { setCallStatus('idle'); addNotification("Connection failed", 'error'); }
  };
  
  const cleanupCall = () => {
      if (peerConnectionRef.current) {
          peerConnectionRef.current.close();
          peerConnectionRef.current = null;
      }
      if (localStreamRef.current) {
          localStreamRef.current.getTracks().forEach(track => track.stop());
          localStreamRef.current = null;
      }
      if (signalingChannelRef.current) {
          supabase.removeChannel(signalingChannelRef.current);
          signalingChannelRef.current = null;
      }
      if (localVideoRef.current) localVideoRef.current.srcObject = null;
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
      
      setCallStatus('idle');
      setActiveCall(null);
  };
  
  const endCallUI = () => {
      if (activeCallRef.current) db.endCall(activeCallRef.current.id);
      cleanupCall();
  };

  const initializeWebRTC = async (isCaller: boolean, callId: string) => {
      try {
          const stream = await navigator.mediaDevices.getUserMedia({ 
              video: activeCallRef.current?.type === 'video', 
              audio: true 
          });
          
          localStreamRef.current = stream;
          
          // Show local video but mute it to prevent echo
          if (localVideoRef.current) {
              localVideoRef.current.srcObject = stream;
              localVideoRef.current.muted = true;
          }
  
          // Setup PeerConnection
          const pc = new RTCPeerConnection({
              iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
          });
          peerConnectionRef.current = pc;
  
          stream.getTracks().forEach(track => pc.addTrack(track, stream));
  
          pc.ontrack = (event) => {
              if (remoteVideoRef.current && event.streams[0]) {
                  remoteVideoRef.current.srcObject = event.streams[0];
              }
          };
  
          // Setup Signaling Channel
          const channel = supabase.channel(`call_sig:${callId}`);
          signalingChannelRef.current = channel;
          
          channel.on('broadcast', { event: 'signal' }, async ({ payload }) => {
              if (!pc || payload.senderId === currentUser?.id) return;
              
              try {
                  if (payload.type === 'offer') {
                      if (isCaller) return; 
                      await pc.setRemoteDescription(new RTCSessionDescription(payload.data));
                      const answer = await pc.createAnswer();
                      await pc.setLocalDescription(answer);
                      channel.send({
                          type: 'broadcast',
                          event: 'signal',
                          payload: { type: 'answer', data: answer, senderId: currentUser?.id }
                      });
                  } else if (payload.type === 'answer') {
                      if (!isCaller) return;
                      await pc.setRemoteDescription(new RTCSessionDescription(payload.data));
                  } else if (payload.type === 'ice-candidate' && payload.data) {
                      await pc.addIceCandidate(new RTCIceCandidate(payload.data));
                  }
              } catch (e) { console.error("Signaling error", e); }
          })
          .subscribe(async (status) => {
              if (status === 'SUBSCRIBED' && isCaller) {
                  const offer = await pc.createOffer();
                  await pc.setLocalDescription(offer);
                  channel.send({
                      type: 'broadcast',
                      event: 'signal',
                      payload: { type: 'offer', data: offer, senderId: currentUser?.id }
                  });
              }
          });
          
          pc.onicecandidate = (event) => {
              if (event.candidate) {
                  channel.send({
                      type: 'broadcast',
                      event: 'signal',
                      payload: { type: 'ice-candidate', data: event.candidate, senderId: currentUser?.id }
                  });
              }
          };
  
      } catch (err) {
          console.error(err);
          addNotification("Microphone/Camera access denied.", 'error');
          endCallUI();
      }
  };

  const handleSearch = async (q: string) => {
      setSearchQuery(q);
      if (q.length > 2) {
          const results = await db.searchUsers(q);
          setGlobalSearchResults(results.filter(u => u.id !== currentUser?.id));
      } else { setGlobalSearchResults([]); }
  };

  const createChatFromSearch = (user: User) => {
      if (!currentUser) return;
      const chatId = db.getConversationId(currentUser.id, user.id);
      if (!chats.find(c => c.id === chatId)) {
          const newChat: ChatSession = { id: chatId, participant: user, unreadCount: 0, folderId: 'all' };
          setChats(prev => [newChat, ...prev]);
      }
      openChat(chatId);
      setSearchQuery('');
      setGlobalSearchResults([]);
  };

  const getBackground = () => {
    if (customBackground) return `url(${customBackground})`;
    return `url(${THEMES[theme].bg})`; 
  };

  const getThemeClass = (type: 'btn' | 'accent' | 'panel') => THEMES[theme][type];

  // Liquid Glass Style Logic - Applied to all modals
  const modalClass = liquidGlass 
    ? 'bg-slate-900/20 backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] backdrop-saturate-150' 
    : 'bg-slate-900 border border-white/10 shadow-2xl';

  // --- Render ---

  if (appState === AppState.LOGIN || appState === AppState.REGISTER) {
      return (
      <div className="h-[100dvh] w-full flex items-center justify-center bg-[#0f172a] text-white bg-cover bg-center" style={{ backgroundImage: getBackground(), backgroundSize: `${backgroundZoom}%` }}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
        <div className={`relative z-10 w-[90%] max-w-md p-8 rounded-2xl ${liquidGlass ? 'bg-slate-900/30 backdrop-blur-xl backdrop-saturate-150' : 'bg-slate-900/80'} border border-white/10 shadow-2xl animate-fade-scale`}>
          <div className="flex justify-center mb-6"><div className="scale-150"><VanishLogo accent={getThemeClass('accent')} /></div></div>
          <h2 className="text-3xl font-bold text-center mb-2 bg-clip-text text-transparent bg-gradient-to-r" style={{ backgroundImage: `linear-gradient(to right, var(--tw-gradient-stops))`,  }}>{appState === AppState.LOGIN ? 'Welcome Back' : 'Join Vanish'}</h2>
          <p className="text-center text-slate-400 mb-8">Seamless, encrypted, ephemeral.</p>
          <form onSubmit={appState === AppState.LOGIN ? handleLogin : handleRegister} className="space-y-4">
            <div><label className="block text-xs font-medium text-slate-400 mb-1 ml-1">Email</label><input type="text" value={authEmail} onChange={e => setAuthEmail(e.target.value)} className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" placeholder="name@example.com" required /></div>
            {appState === AppState.REGISTER && (
              <>
                <div><label className="block text-xs font-medium text-slate-400 mb-1 ml-1">Display Name</label><input type="text" value={authDisplayName} onChange={e => setAuthDisplayName(e.target.value)} className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" placeholder="Agent Smith" required /></div>
                <div><label className="block text-xs font-medium text-slate-400 mb-1 ml-1">Username</label><input type="text" value={authUsername} onChange={e => setAuthUsername(e.target.value)} className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" placeholder="agent_smith" required /></div>
              </>
            )}
            <div className="relative"><label className="block text-xs font-medium text-slate-400 mb-1 ml-1">Password</label><input type={showPassword ? "text" : "password"} value={authPassword} onChange={e => setAuthPassword(e.target.value)} className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all pr-10" placeholder="••••••••" required /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 bottom-3 text-slate-400 hover:text-white">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
            {authError && <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 text-xs flex items-center gap-2"><div className="w-1 h-full bg-red-500 rounded-full"></div>{authError}</div>}
            <button type="submit" className={`w-full py-3 rounded-xl ${getThemeClass('btn')} text-white font-bold shadow-lg shadow-blue-500/25 transition-all active:scale-95 mt-4`}>{appState === AppState.LOGIN ? 'Log In' : 'Create Account'}</button>
          </form>
          <div className="mt-6 text-center"><button onClick={() => { setAppState(appState === AppState.LOGIN ? AppState.REGISTER : AppState.LOGIN); setAuthError(''); }} className="text-slate-400 hover:text-white text-sm transition-colors">{appState === AppState.LOGIN ? "Don't have an identity? Create Account" : "Back to Login"}</button></div>
        </div>
        {notifications.map(n => <Toast key={n.id} notification={n} onClose={() => removeNotification(n.id)} />)}
      </div>
    );
  }

  const filteredChats = activeFolder === 'all' ? chats : chats.filter(c => c.folderId === activeFolder);
  const activeChatSession = chats.find(c => c.id === activeChatId);
  
  // Dynamic Styles
  const mainPanelClass = `${getThemeClass('panel')} ${liquidGlass ? 'backdrop-blur-2xl bg-slate-900/30 border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] backdrop-saturate-150' : 'backdrop-blur-xl border-r border-white/5'}`;
  const flexDirection = sidebarPosition === 'right' ? 'flex-row-reverse' : 'flex-row';

  return (
    <div className={`flex h-[100dvh] w-full transition-colors duration-500 bg-[#0f172a] ${flexDirection}`} style={{ backgroundImage: getBackground(), backgroundSize: `${backgroundZoom}%`, backgroundPosition: 'center' }}>
       <div className="absolute inset-0 bg-slate-900 transition-all duration-500" style={{ opacity: transparency / 100, backdropFilter: `blur(${backgroundBlur}px)` }}></div>
       {notifications.map(n => <Toast key={n.id} notification={n} onClose={() => removeNotification(n.id)} />)}
       <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />

       {callStatus !== 'idle' && (
           <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-lg flex flex-col items-center justify-center text-white animate-fade-scale">
               <div className={`w-32 h-32 rounded-full bg-gradient-to-br ${getThemeClass('accent')} flex items-center justify-center mb-8 shadow-2xl animate-pulse`}>{activeCall?.type === 'video' ? <Video size={48} /> : <Phone size={48} />}</div>
               <h2 className="text-3xl font-bold mb-2">{callStatus === 'incoming' ? 'Incoming Call...' : callStatus === 'outgoing' ? 'Calling...' : 'Connected'}</h2>
               <div className="flex gap-8">
                   {(callStatus === 'incoming') && (<button onClick={() => { if(activeCall) { db.answerCall(activeCall.id); setCallStatus('connected'); initializeWebRTC(false, activeCall.id); }}} className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center shadow-lg"><Phone size={28} /></button>)}
                   <button onClick={endCallUI} className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center shadow-lg"><Phone size={28} className="rotate-135" /></button>
               </div>
               <div className={`mt-8 flex gap-4 ${activeCall?.type === 'audio' ? 'opacity-0 pointer-events-none h-0' : ''}`}><video ref={localVideoRef} autoPlay playsInline className="w-48 h-36 bg-black rounded-lg" /><video ref={remoteVideoRef} autoPlay playsInline className="w-48 h-36 bg-black rounded-lg" /></div>
           </div>
       )}

       {/* Sidebar */}
       <div className={`relative z-10 flex-col h-full w-full md:w-96 ${mainPanelClass} ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
          {/* Header */}
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
             <div className="relative" ref={mainMenuRef}>
                <button onClick={() => setIsMainMenuOpen(!isMainMenuOpen)} className="text-white/80 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full"><Menu size={24} /></button>
                {isMainMenuOpen && (
                    <div className={`absolute top-10 left-0 ${modalClass} rounded-xl shadow-2xl py-2 w-48 z-50 animate-fade-scale`}>
                        <button onClick={() => { setIsSettingsModalOpen(true); setIsMainMenuOpen(false); }} className="w-full text-left px-4 py-2 hover:bg-white/5 text-sm text-white flex items-center gap-2"><SettingsIcon size={16} /> Settings</button>
                        <button onClick={() => { setIsGroupModalOpen(true); setIsMainMenuOpen(false); }} className="w-full text-left px-4 py-2 hover:bg-white/5 text-sm text-white flex items-center gap-2"><UserIcon size={16} /> Create Group</button>
                        <button onClick={() => { setIsCreateFolderOpen(true); setIsMainMenuOpen(false); }} className="w-full text-left px-4 py-2 hover:bg-white/5 text-sm text-white flex items-center gap-2"><FolderPlus size={16} /> Create Folder</button>
                        <div className="h-px bg-white/5 my-1"></div>
                        <button onClick={handleLogout} className="w-full text-left px-4 py-2 hover:bg-white/5 text-sm text-red-400 flex items-center gap-2"><LogOut size={16} /> Log Out</button>
                    </div>
                )}
             </div>
             <div className="flex items-center gap-2"><VanishLogo accent={getThemeClass('accent')} /><span className="font-bold text-xl tracking-tight text-white">Vanish</span></div>
             <div className="w-10"></div>
          </div>
          
          <div className="px-4 py-3">
             <div className="relative group"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="text" placeholder="Search" value={searchQuery} onChange={e => handleSearch(e.target.value)} className="w-full bg-slate-800/50 border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:bg-slate-800/80 focus:ring-1 focus:ring-blue-500/50 transition-all" /></div>
          </div>
          <div className="px-4 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {folders.map(f => (<button key={f.id} onClick={() => setActiveFolder(f.id)} className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${activeFolder === f.id ? `${getThemeClass('btn')} text-white` : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}>{f.name}</button>))}
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {globalSearchResults.length > 0 && (
                  <div className="mb-4">
                      <h3 className="text-xs font-bold text-slate-500 uppercase px-4 mb-2">Search Results</h3>
                      {globalSearchResults.map(u => (
                          <div key={u.id} onClick={() => createChatFromSearch(u)} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 cursor-pointer transition-colors">
                              <UserAvatar username={u.username} src={u.avatar} />
                              <div><h4 className="text-sm font-medium text-white">{u.displayName}</h4><p className="text-xs text-slate-400">@{u.username}</p></div><Plus className="ml-auto text-blue-400" size={16} />
                          </div>
                      ))}
                  </div>
              )}
              {filteredChats.map(chat => {
                    const isOnline = isUserOnline(chat.participant.id);
                    return (
                        <div key={chat.id} onClick={() => openChat(chat.id)} onContextMenu={(e) => { e.preventDefault(); setContextMenu({ visible: true, x: e.clientX, y: e.clientY, chatId: chat.id }); }} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border border-transparent ${activeChatId === chat.id ? 'bg-white/10' : 'hover:bg-white/5'}`}>
                            <div className="relative">
                                <UserAvatar username={chat.participant.username} src={chat.participant.avatar} size="lg" />
                                {isOnline && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#0f172a]"></div>}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-center mb-0.5">
                                    <h4 className="text-sm font-semibold text-white truncate">{chat.customName || chat.participant.displayName}{chat.participant.id === 'vanish_ai' && <span className="ml-1 text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded">BOT</span>}</h4>
                                    {chat.lastMessage && <span className="text-[10px] text-slate-500">{new Date(chat.lastMessage.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>}
                                </div>
                                <p className={`text-xs truncate ${typingUsers[chat.id]?.length > 0 ? 'text-blue-400 font-medium animate-pulse' : 'text-slate-400'}`}>{typingUsers[chat.id]?.length > 0 ? 'Typing...' : (chat.lastMessage ? getMessagePreview(chat.lastMessage) : 'Start a conversation')}</p>
                            </div>
                            {chat.unreadCount > 0 && <div className={`w-5 h-5 rounded-full ${getThemeClass('btn')} flex items-center justify-center text-[10px] font-bold text-white`}>{chat.unreadCount}</div>}
                        </div>
                    );
              })}
          </div>
          {currentUser && (
              <div className={`p-4 border-t border-white/5 flex items-center gap-3 cursor-pointer hover:bg-white/5 transition-colors ${getThemeClass('panel')}`} onClick={() => { setEditProfileData({ displayName: currentUser.displayName, username: currentUser.username, bio: currentUser.bio || '' }); setIsProfileModalOpen(true); }}>
                  <UserAvatar username={currentUser.username} src={currentUser.avatar} />
                  <div className="flex-1 min-w-0"><h4 className="text-sm font-bold text-white truncate">{currentUser.displayName}</h4><p className="text-xs text-green-400">Online</p></div>
              </div>
          )}
       </div>

       {/* Chat Area */}
       <div className={`relative z-10 flex-1 flex-col h-full bg-slate-900/30 backdrop-blur-xl ${activeChatId ? 'flex' : 'hidden md:flex'}`}>
          {activeChatId ? (
             <>
                <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3 cursor-pointer hover:bg-white/5 p-2 rounded-lg transition-colors" onClick={() => activeChatSession && openContactInfo(activeChatSession.participant, activeChatSession.id)}>
                        <button onClick={(e) => { e.stopPropagation(); setActiveChatId(null); }} className="md:hidden text-slate-400 hover:text-white mr-2"><ArrowLeft /></button>
                        {activeChatSession?.participant && (
                            <>
                                <UserAvatar username={activeChatSession.participant.username} src={activeChatSession.participant.avatar} />
                                <div>
                                    <h3 className="text-sm font-bold text-white flex items-center gap-2">{activeChatSession.customName || activeChatSession.participant.displayName}{activeChatSession.participant.id !== 'vanish_ai' && <div className="text-slate-500"><Info size={14} /></div>}</h3>
                                    {typingUsers[activeChatId]?.length > 0 ? <p className="text-xs text-blue-400 animate-pulse">Typing...</p> : (activeChatSession.participant.id === 'vanish_ai' ? <p className="text-xs text-blue-400">Vanish AI</p> : isUserOnline(activeChatSession.participant.id) ? <p className="text-xs text-green-400">Online</p> : <p className="text-xs text-slate-500">Offline</p>)}
                                </div>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-4 text-slate-400 relative" ref={chatMenuRef}>
                        <button onClick={() => startCall('audio')} className="hover:text-white"><Phone size={20} /></button>
                        <button onClick={() => startCall('video')} className="hover:text-white"><Video size={20} /></button>
                        <button onClick={() => setShowChatMenu(!showChatMenu)} className="hover:text-white"><MoreVertical size={20} /></button>
                        {showChatMenu && (
                            <div className={`absolute top-10 right-0 ${modalClass} rounded-xl shadow-2xl py-2 w-48 z-50`}>
                                <button onClick={handleClearChat} className="w-full text-left px-4 py-2 hover:bg-white/5 text-sm text-white flex items-center gap-2"><Trash2 size={16} /> Clear Chat</button>
                                <button onClick={handleBlockUser} className={`w-full text-left px-4 py-2 hover:bg-white/5 text-sm flex items-center gap-2 ${activeChatSession?.participant.id === 'vanish_ai' ? 'text-slate-500 cursor-not-allowed' : 'text-red-400'}`} disabled={activeChatSession?.participant.id === 'vanish_ai'}><X size={16} /> {currentUser?.blockedUsers?.includes(activeChatSession?.participant.id || '') ? 'Unblock User' : 'Block User'}</button>
                                <button onClick={() => { setShowChatMenu(false); if(activeChatSession) openContactInfo(activeChatSession.participant, activeChatSession.id); }} className="w-full text-left px-4 py-2 hover:bg-white/5 text-sm text-white flex items-center gap-2"><UserIcon size={16} /> View Profile</button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
                    {messages.map((msg, i) => {
                        const isMe = msg.senderId === currentUser?.id;
                        if (msg.type === 'sticker') {
                            return (
                                <div key={msg.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                    <div className="flex flex-col items-end">
                                        <div className="p-2"><GhostSticker id={decryptMessage(msg.content)} className="w-28 h-28 drop-shadow-lg" /></div>
                                        <span className={`text-[10px] pr-2 ${isMe ? 'text-blue-200' : 'text-slate-500'}`}>{new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                    </div>
                                </div>
                            );
                        }
                        return (
                            <div key={msg.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[75%] rounded-2xl ${compactMode ? 'px-3 py-1.5' : 'px-4 py-2.5'} shadow-sm ${isMe ? `${getThemeClass('btn')} text-white rounded-br-none` : 'bg-white/10 text-slate-200 rounded-bl-none backdrop-blur-sm border border-white/5'}`}>
                                    {msg.type === 'text' && <p className="text-sm leading-relaxed">{decryptMessage(msg.content)}</p>}
                                    {msg.type === 'voice' && <audio controls src={decryptMessage(msg.content)} className="w-48 h-8 mt-1" />}
                                    {msg.type === 'image' && <img src={decryptMessage(msg.content)} alt="Attachment" className="max-w-[200px] rounded-lg" />}
                                    {msg.type === 'file' && <div className="flex items-center gap-3 p-1"><div className="p-2 bg-white/10 rounded-lg"><FileIcon size={24} /></div><div className="flex flex-col"><span className="text-xs font-bold max-w-[150px] truncate">{msg.fileName || 'Attachment'}</span><a href={decryptMessage(msg.content)} download={msg.fileName || 'file'} className="text-xs underline hover:text-blue-200 flex items-center gap-1 mt-1"><Download size={10} /> Download</a></div></div>}
                                    <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-white/70' : 'text-slate-500'}`}>{new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                                </div>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                <div className="p-4 pt-0">
                    <div className="relative flex items-center gap-2 p-2 transition-all" ref={emojiPickerRef}>
                        <button onClick={() => { setShowEmojiPicker(!showEmojiPicker); setShowStickerPicker(false); }} className="p-2 text-slate-400 hover:text-yellow-400"><Smile size={20} /></button>
                        <button onClick={() => { setShowStickerPicker(!showStickerPicker); setShowEmojiPicker(false); }} className="p-2 text-slate-400 hover:text-purple-400"><Sticker size={20} /></button>
                        
                        {showEmojiPicker && (
                            <div className={`absolute bottom-16 left-0 ${modalClass} rounded-xl p-2 grid grid-cols-6 gap-2 shadow-xl z-50`}>
                                {['😀','😂','😍','🥺','😎','👻','💀','🔥','👍','❤️','🎉','👋'].map(e => <button key={e} onClick={() => setInputMessage(p => p + e)} className="text-xl hover:bg-white/10 p-1 rounded">{e}</button>)}
                            </div>
                        )}

                        {showStickerPicker && (
                            <div className={`absolute bottom-16 left-0 ${modalClass} rounded-xl p-4 shadow-xl z-50 w-72 h-64 overflow-y-auto`}>
                                <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Vanish Ghosts</h4>
                                <div className="grid grid-cols-3 gap-3">
                                    {STICKERS.map((s) => (
                                        <button key={s.id} onClick={() => sendMessage('sticker', s.id)} className="hover:scale-110 transition-transform p-1 rounded bg-white/5 hover:bg-white/10 flex items-center justify-center">
                                            <GhostSticker id={s.id} className="w-16 h-16" />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <button onClick={() => fileInputRef.current?.click()} className="p-2 text-slate-400 hover:text-blue-400"><Paperclip size={20} /></button>
                        <input type="text" value={inputMessage} onChange={e => { setInputMessage(e.target.value); handleTyping(true); }} onBlur={() => handleTyping(false)} onKeyDown={e => e.key === 'Enter' && sendMessage('text')} placeholder="Message..." className="flex-1 bg-transparent text-white placeholder:text-slate-500 focus:outline-none text-sm" />
                        {inputMessage.trim() ? (<button onClick={() => sendMessage('text')} className={`p-2 ${getThemeClass('btn')} text-white rounded-lg shadow-lg shadow-blue-600/20`}><Send size={18} /></button>) : (<button onMouseDown={() => { setIsRecording(true); setRecordingTime(0); }} onMouseUp={() => setIsRecording(false)} className={`p-2 rounded-lg transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'text-slate-400 hover:text-white'}`}><Mic size={20} /></button>)}
                    </div>
                </div>
             </>
          ) : (
             <div className="flex flex-col items-center justify-center h-full text-slate-500"><div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6 animate-pulse"><VanishLogo accent={getThemeClass('accent')} /></div><p className="text-lg font-medium">Select a chat to begin fading away...</p></div>
          )}
       </div>

       {contextMenu.visible && (
           <div className={`fixed z-50 ${modalClass} rounded-lg shadow-xl py-1 w-40 text-sm text-slate-200`} style={{ top: contextMenu.y, left: contextMenu.x }}>
               <button onClick={() => { setContextMenu({ ...contextMenu, visible: false }); openRenameModal(contextMenu.chatId); }} className="w-full text-left px-4 py-2 hover:bg-white/5">Rename Contact</button>
               <button onClick={() => { setContextMenu({ ...contextMenu, visible: false }); }} className="w-full text-left px-4 py-2 hover:bg-white/5">Pin Chat</button>
               <button onClick={() => { setContextMenu({ ...contextMenu, visible: false }); }} className="w-full text-left px-4 py-2 hover:bg-white/5 text-red-400">Delete</button>
           </div>
       )}
       {contextMenu.visible && <div className="fixed inset-0 z-40" onClick={() => setContextMenu({ ...contextMenu, visible: false })}></div>}

       {isSettingsModalOpen && (
           <div className={`fixed inset-0 z-50 flex items-center justify-center ${liquidGlass ? 'bg-black/40' : 'bg-black/70'} backdrop-blur-sm`}>
               <div className={`${modalClass} w-[95%] max-w-2xl h-[90vh] md:h-[600px] rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden`}>
                   {/* Tabs */}
                   <div className={`w-full md:w-48 border-b md:border-b-0 md:border-r border-white/5 ${liquidGlass ? 'bg-slate-900/30' : 'bg-slate-900/50'} p-4 md:p-6 flex flex-row md:flex-col gap-2 overflow-x-auto`}>
                       <h3 className="hidden md:block text-xl font-bold text-white mb-6">Settings</h3>
                       {[
                           { id: 'appearance', icon: Palette, label: 'Appearance' },
                           { id: 'interface', icon: Layout, label: 'Interface' },
                           { id: 'privacy', icon: Shield, label: 'Privacy' }
                       ].map(tab => (
                           <button key={tab.id} onClick={() => setSettingsTab(tab.id as any)} className={`flex items-center gap-3 p-3 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${settingsTab === tab.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
                               <tab.icon size={18} /> {tab.label}
                           </button>
                       ))}
                   </div>
                   
                   {/* Content */}
                   <div className="flex-1 p-6 md:p-8 overflow-y-auto bg-transparent">
                       <div className="flex justify-between items-center mb-6">
                           <h2 className="text-2xl font-bold text-white capitalize">{settingsTab}</h2>
                           <button onClick={() => setIsSettingsModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white"><X /></button>
                       </div>

                       {settingsTab === 'appearance' && (
                           <div className="space-y-8 animate-fade-scale">
                               <div>
                                   <label className="text-xs font-bold text-slate-500 uppercase mb-4 block">Themes</label>
                                   <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                       {Object.entries(THEMES).map(([key, val]) => (
                                           <button key={key} onClick={() => setTheme(key as any)} className={`relative group overflow-hidden rounded-xl border-2 transition-all ${theme === key ? 'border-blue-500' : 'border-transparent hover:border-white/20'}`}>
                                               <div className="h-20 md:h-24 bg-cover bg-center" style={{ backgroundImage: `url(${val.bg})` }}></div>
                                               <div className="p-3 bg-slate-800 text-left">
                                                   <span className="text-sm font-medium text-white block">{val.name}</span>
                                                   <div className={`h-1 w-full mt-2 rounded-full bg-gradient-to-r ${val.accent}`}></div>
                                               </div>
                                               {theme === key && <div className="absolute top-2 right-2 bg-blue-500 rounded-full p-1"><Check size={12} className="text-white" /></div>}
                                           </button>
                                       ))}
                                   </div>
                               </div>
                               <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                                   <div><span className="text-sm font-medium text-white">Liquid Glass</span><p className="text-xs text-slate-400">Enhance blur and gloss effects</p></div>
                                   <button onClick={() => setLiquidGlass(!liquidGlass)} className={`w-12 h-6 rounded-full transition-colors relative ${liquidGlass ? 'bg-blue-600' : 'bg-slate-700'}`}><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${liquidGlass ? 'left-7' : 'left-1'}`}></div></button>
                               </div>
                               <div>
                                   <div className="flex justify-between mb-2"><label className="text-xs font-bold text-slate-500 uppercase">Overlay Opacity</label><span className="text-xs text-blue-400">{transparency}%</span></div>
                                   <input type="range" min="0" max="100" value={transparency} onChange={(e) => setTransparency(Number(e.target.value))} className="w-full accent-blue-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer" />
                                   <p className="text-[10px] text-slate-500 mt-1">0% = Clear Image, 100% = Hidden Image</p>
                               </div>
                               <div>
                                   <div className="flex justify-between mb-2"><label className="text-xs font-bold text-slate-500 uppercase">Background Blur</label><span className="text-xs text-blue-400">{backgroundBlur}px</span></div>
                                   <div className="flex items-center gap-3">
                                      <Droplets size={16} className="text-slate-400" />
                                      <input type="range" min="0" max="20" value={backgroundBlur} onChange={(e) => setBackgroundBlur(Number(e.target.value))} className="w-full accent-blue-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer" />
                                   </div>
                               </div>
                               <div>
                                   <div className="flex justify-between mb-2"><label className="text-xs font-bold text-slate-500 uppercase">Background Zoom</label><span className="text-xs text-blue-400">{backgroundZoom}%</span></div>
                                   <div className="flex items-center gap-3">
                                      <ZoomIn size={16} className="text-slate-400" />
                                      <input type="range" min="100" max="200" value={backgroundZoom} onChange={(e) => setBackgroundZoom(Number(e.target.value))} className="w-full accent-blue-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer" />
                                   </div>
                               </div>
                               <div className="border-2 border-dashed border-slate-700 rounded-xl p-6 text-center hover:border-blue-500/50 hover:bg-blue-500/5 transition-all cursor-pointer" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const file = e.dataTransfer.files[0]; if (file?.type.startsWith('image/')) { const reader = new FileReader(); reader.onload = (ev) => setCustomBackground(ev.target?.result as string); reader.readAsDataURL(file); }}}><p className="text-xs text-slate-400">Drag & Drop Image for Custom Background</p></div>
                           </div>
                       )}

                       {settingsTab === 'interface' && (
                           <div className="space-y-4 animate-fade-scale">
                               <div className="p-4 bg-white/5 rounded-xl flex items-center justify-between">
                                   <div className="flex items-center gap-3"><div className="p-2 bg-slate-800 rounded-lg"><Monitor size={20} className="text-blue-400" /></div><div><span className="text-sm font-medium text-white block">Sidebar Position</span><span className="text-xs text-slate-400">Move sidebar to the right</span></div></div>
                                   <div className="flex bg-slate-900 rounded-lg p-1">
                                       <button onClick={() => setSidebarPosition('left')} className={`px-3 py-1 text-xs rounded-md transition-all ${sidebarPosition === 'left' ? 'bg-slate-700 text-white' : 'text-slate-500'}`}>Left</button>
                                       <button onClick={() => setSidebarPosition('right')} className={`px-3 py-1 text-xs rounded-md transition-all ${sidebarPosition === 'right' ? 'bg-slate-700 text-white' : 'text-slate-500'}`}>Right</button>
                                   </div>
                               </div>
                               <div className="p-4 bg-white/5 rounded-xl flex items-center justify-between">
                                   <div className="flex items-center gap-3"><div className="p-2 bg-slate-800 rounded-lg"><Layout size={20} className="text-purple-400" /></div><div><span className="text-sm font-medium text-white block">Compact Mode</span><span className="text-xs text-slate-400">Denser message layout</span></div></div>
                                   <button onClick={() => setCompactMode(!compactMode)} className={`w-12 h-6 rounded-full transition-colors relative ${compactMode ? 'bg-purple-600' : 'bg-slate-700'}`}><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${compactMode ? 'left-7' : 'left-1'}`}></div></button>
                               </div>
                           </div>
                       )}

                       {settingsTab === 'privacy' && (
                           <div className="space-y-4 animate-fade-scale">
                               <div className="p-4 bg-white/5 rounded-xl border border-blue-500/20"><p className="text-sm text-blue-200">Vanish uses end-to-end encryption for all messages. Data is not stored on a central server permanently.</p></div>
                               <div className="p-4 bg-white/5 rounded-xl flex items-center justify-between">
                                   <div><span className="text-sm font-medium text-white block">Show Email on Profile</span><span className="text-xs text-slate-400">Allow others to see your email</span></div>
                                   <button onClick={() => setPrivacyShowEmail(!privacyShowEmail)} className={`w-12 h-6 rounded-full transition-colors relative ${privacyShowEmail ? 'bg-green-600' : 'bg-slate-700'}`}><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${privacyShowEmail ? 'left-7' : 'left-1'}`}></div></button>
                               </div>
                               <div className="p-4 bg-white/5 rounded-xl flex items-center justify-between">
                                   <div><span className="text-sm font-medium text-white block">Show Phone Number</span><span className="text-xs text-slate-400">Allow others to see your phone</span></div>
                                   <button onClick={() => setPrivacyShowPhone(!privacyShowPhone)} className={`w-12 h-6 rounded-full transition-colors relative ${privacyShowPhone ? 'bg-green-600' : 'bg-slate-700'}`}><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${privacyShowPhone ? 'left-7' : 'left-1'}`}></div></button>
                               </div>
                           </div>
                       )}
                   </div>
               </div>
           </div>
       )}

       {isRenameModalOpen && (
           <div className={`fixed inset-0 z-50 flex items-center justify-center ${liquidGlass ? 'bg-black/40' : 'bg-black/70'} backdrop-blur-sm`}>
               <div className={`${modalClass} p-6 rounded-2xl w-[90%] max-w-sm shadow-2xl`}>
                   <h3 className="text-lg font-bold text-white mb-4">Rename Contact</h3>
                   <input autoFocus type="text" value={renameContactName} onChange={e => setRenameContactName(e.target.value)} className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2 text-white mb-4 focus:outline-none focus:border-blue-500" placeholder="New Name" />
                   <div className="flex gap-2"><button onClick={() => setIsRenameModalOpen(false)} className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg">Cancel</button><button onClick={handleRenameContact} className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg">Save</button></div>
               </div>
           </div>
       )}
       
       {isContactProfileOpen && activeContactProfile && (
           <div className={`fixed inset-0 z-50 flex items-center justify-center ${liquidGlass ? 'bg-black/40' : 'bg-black/70'} backdrop-blur-sm`}>
               <div className={`${modalClass} p-8 rounded-3xl w-[90%] max-w-sm shadow-2xl flex flex-col items-center relative`}>
                   <button onClick={() => setIsContactProfileOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white"><X /></button>
                   <div className="mb-6"><UserAvatar username={activeContactProfile.username} src={activeContactProfile.avatar} size="2xl" /></div>
                   <h2 className="text-2xl font-bold text-white mb-1">{activeContactProfile.displayName}</h2>
                   <p className="text-sm text-slate-400 mb-4">@{activeContactProfile.username}</p>
                   <div className="w-full bg-white/5 rounded-xl p-4 mb-6 text-center"><p className="text-xs font-bold text-slate-500 uppercase mb-2">Bio</p><p className="text-sm text-slate-300 leading-relaxed italic">{activeContactProfile.bio || "No bio set"}</p></div>
                   <div className="flex gap-3 w-full"><button onClick={() => openRenameModal(renameTargetId!)} className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-medium transition-colors">Rename</button><button onClick={() => { startCall('audio'); setIsContactProfileOpen(false); }} className={`flex-1 py-3 ${getThemeClass('btn')} text-white rounded-xl font-medium shadow-lg shadow-blue-500/20`}>Call</button></div>
               </div>
           </div>
       )}
       
       {isProfileModalOpen && (
           <div className={`fixed inset-0 z-50 flex items-center justify-center ${liquidGlass ? 'bg-black/40' : 'bg-black/70'} backdrop-blur-sm`}>
               <div className={`${modalClass} p-6 rounded-2xl w-[90%] max-w-sm shadow-2xl`}>
                   <h3 className="text-lg font-bold text-white mb-6">Edit Profile</h3>
                   <div className="mb-4"><label className="block text-xs font-medium text-slate-400 mb-1">Display Name</label><input type="text" value={editProfileData.displayName} onChange={e => setEditProfileData({ ...editProfileData, displayName: e.target.value })} className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-all" /></div>
                   <div className="mb-4"><label className="block text-xs font-medium text-slate-400 mb-1">Username</label><input type="text" value={editProfileData.username} onChange={e => setEditProfileData({ ...editProfileData, username: e.target.value })} className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-all" /></div>
                   <div className="mb-6"><label className="block text-xs font-medium text-slate-400 mb-1">Bio</label><textarea value={editProfileData.bio} onChange={e => setEditProfileData({ ...editProfileData, bio: e.target.value })} className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 min-h-[100px] resize-none transition-all" placeholder="Tell us about yourself..."></textarea></div>
                   <div className="flex gap-3"><button onClick={() => setIsProfileModalOpen(false)} className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium">Cancel</button><button onClick={handleUpdateProfile} className={`flex-1 py-3 ${getThemeClass('btn')} text-white rounded-xl font-medium shadow-lg shadow-blue-500/20`}>Save Changes</button></div>
               </div>
           </div>
       )}

       {isCreateFolderOpen && (
           <div className={`fixed inset-0 z-50 flex items-center justify-center ${liquidGlass ? 'bg-black/40' : 'bg-black/70'} backdrop-blur-sm`}>
               <div className={`${modalClass} p-6 rounded-2xl w-[90%] max-w-sm shadow-2xl`}>
                   <h3 className="text-lg font-bold text-white mb-4">New Folder</h3>
                   <input autoFocus type="text" value={newFolderName} onChange={e => setNewFolderName(e.target.value)} className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2 text-white mb-4 focus:outline-none focus:border-blue-500" placeholder="Folder Name" />
                   <div className="flex gap-2"><button onClick={() => setIsCreateFolderOpen(false)} className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg">Cancel</button><button onClick={() => { if(newFolderName) { setFolders(prev => [...prev, {id: newFolderName.toLowerCase(), name: newFolderName}]); setNewFolderName(''); setIsCreateFolderOpen(false); }}} className={`flex-1 py-2 ${getThemeClass('btn')} text-white rounded-lg`}>Create</button></div>
               </div>
           </div>
       )}
       
       {isGroupModalOpen && (
           <div className={`fixed inset-0 z-50 flex items-center justify-center ${liquidGlass ? 'bg-black/40' : 'bg-black/70'} backdrop-blur-sm`}>
               <div className={`${modalClass} p-6 rounded-2xl w-[90%] max-w-sm shadow-2xl`}>
                   <h3 className="text-lg font-bold text-white mb-4">Create Group</h3>
                   <input type="text" value={newGroupName} onChange={e => setNewGroupName(e.target.value)} className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2 text-white mb-4 focus:outline-none focus:border-blue-500" placeholder="Group Name" />
                   <div className="max-h-48 overflow-y-auto mb-4 space-y-1 border border-white/5 rounded-xl p-2">
                       {chats.filter(c => !c.isGroup && c.participant.id !== 'vanish_ai').map(c => (
                           <div key={c.participant.id} onClick={() => setSelectedGroupMembers(prev => prev.includes(c.participant.id) ? prev.filter(id => id !== c.participant.id) : [...prev, c.participant.id])} className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer ${selectedGroupMembers.includes(c.participant.id) ? 'bg-blue-600/20 text-blue-200' : 'hover:bg-white/5 text-slate-300'}`}>
                               <div className={`w-4 h-4 rounded border flex items-center justify-center ${selectedGroupMembers.includes(c.participant.id) ? 'bg-blue-500 border-blue-500' : 'border-slate-500'}`}>{selectedGroupMembers.includes(c.participant.id) && <Check size={12} className="text-white" />}</div><span className="text-sm">{c.customName || c.participant.displayName}</span>
                           </div>
                       ))}
                   </div>
                   <div className="flex gap-2"><button onClick={() => setIsGroupModalOpen(false)} className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg">Cancel</button><button onClick={() => { setIsGroupModalOpen(false); }} className={`flex-1 py-2 ${getThemeClass('btn')} text-white rounded-lg`}>Create</button></div>
               </div>
           </div>
       )}
    </div>
  );
}
