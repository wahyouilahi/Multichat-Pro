import { IntegrationAccount, Conversation, ChatMessage, PromptTemplate, AuditLog, AppNotification, AIThread, AppUser, ConnectedGmailAccount } from '../types';

export const INITIAL_GMAIL_ACCOUNTS: ConnectedGmailAccount[] = [
  {
    id: 'acc_gmail_1',
    email: 'wahyou.ilahi@gmail.com',
    label: 'Wahyu Ilahi (Akun Utama / AI Gateway)',
    isDefault: true,
    authStatus: 'connected',
    connectedServices: ['Google AI Studio (Gemini)', 'ChatGPT (OpenAI)', 'Claude (Anthropic)', 'IA Dola Assistant', 'IA Qwen 2.5', 'Gmail AI Summarizer & Sync'],
    lastSynced: 'Baru saja'
  },
  {
    id: 'acc_gmail_2',
    email: 'wahyu.ilahi@beraucoal.co.id',
    label: 'Wahyu Ilahi (Enterprise Berau Coal)',
    isDefault: false,
    authStatus: 'connected',
    connectedServices: ['Enterprise AI Docs', 'Internal Cloud Storage'],
    lastSynced: '15m lalu'
  },
  {
    id: 'acc_gmail_3',
    email: 'wahyu.enterprise@gmail.com',
    label: 'Wahyu Projects & Secondary Workspace',
    isDefault: false,
    authStatus: 'connected',
    connectedServices: ['Secondary Backup AI Sync'],
    lastSynced: '1 jam lalu'
  }
];

export const INITIAL_INTEGRATIONS: IntegrationAccount[] = [
  {
    id: 'whatsapp_1',
    name: 'WhatsApp 1',
    category: 'communication',
    platformType: 'whatsapp',
    accountLabel: '+62 852-5067-4441 (Primary Instance)',
    status: 'connected',
    unreadCount: 3,
    iconType: 'whatsapp',
    color: 'emerald',
    details: {
      identifier: '+62 852-5067-4441',
      lastActive: 'Just now',
      authMethod: 'QR',
      isMaskedSecret: true,
      secretPreview: 'WA_SESS_PROD_01_••••••••'
    }
  },
  {
    id: 'whatsapp_2',
    name: 'WhatsApp 2',
    category: 'communication',
    platformType: 'whatsapp',
    accountLabel: '+62 813-8494-6846 (Secondary Instance)',
    status: 'connected',
    unreadCount: 1,
    iconType: 'whatsapp',
    color: 'green',
    details: {
      identifier: '+62 813-8494-6846',
      lastActive: '5m ago',
      authMethod: 'QR',
      isMaskedSecret: true,
      secretPreview: 'WA_SESS_SEC_02_••••••••'
    }
  },
  {
    id: 'telegram',
    name: 'Telegram (+62 852-5067-4441)',
    category: 'communication',
    platformType: 'telegram',
    accountLabel: '+62 852-5067-4441 (@OmniDeskBot)',
    status: 'connected',
    unreadCount: 7,
    iconType: 'telegram',
    color: 'sky',
    details: {
      identifier: '+62 852-5067-4441',
      lastActive: 'Just now',
      authMethod: 'Phone & BotToken',
      isMaskedSecret: true,
      secretPreview: '689241••••••••:AAH-••••••••'
    }
  },
  {
    id: 'messenger',
    name: 'Facebook Messenger',
    category: 'communication',
    platformType: 'messenger',
    accountLabel: 'PT OmniDesk Solution Official Page',
    status: 'connected',
    unreadCount: 0,
    iconType: 'messenger',
    color: 'indigo',
    details: {
      identifier: 'Page_ID_9041284910',
      lastActive: '12m ago',
      authMethod: 'OAuth',
      isMaskedSecret: true,
      secretPreview: 'EAAQZ••••••••ZDZD'
    }
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    category: 'ai',
    platformType: 'openai',
    accountLabel: 'OpenAI API (GPT-4o & Turbo)',
    status: 'connected',
    iconType: 'openai',
    color: 'teal',
    details: {
      model: 'gpt-4o',
      lastActive: 'Just now',
      authMethod: 'APIKey',
      isMaskedSecret: true,
      secretPreview: 'sk-proj-••••••••••••••••38fA',
      connectedGmail: 'wahyou.ilahi@gmail.com'
    }
  },
  {
    id: 'claude',
    name: 'Claude',
    category: 'ai',
    platformType: 'anthropic',
    accountLabel: 'Anthropic API (Sonnet & Haiku)',
    status: 'connected',
    iconType: 'anthropic',
    color: 'amber',
    details: {
      model: 'claude-3-5-sonnet',
      lastActive: 'Just now',
      authMethod: 'APIKey',
      isMaskedSecret: true,
      secretPreview: 'sk-ant-api03-••••••••••••v1B',
      connectedGmail: 'wahyou.ilahi@gmail.com'
    }
  },
  {
    id: 'aistudio',
    name: 'Google AI Studio (Gemini)',
    category: 'ai',
    platformType: 'gemini',
    accountLabel: 'Gemini 3.7 Flash & 3.1 Pro Cloud Instance',
    status: 'connected',
    iconType: 'gemini',
    color: 'blue',
    details: {
      model: 'gemini-3.7-flash',
      lastActive: 'Just now',
      authMethod: 'APIKey',
      isMaskedSecret: true,
      secretPreview: 'AIzaSy••••••••••••••••G09p',
      connectedGmail: 'wahyou.ilahi@gmail.com'
    }
  },
  {
    id: 'dola',
    name: 'IA Dola (Smart Assistant)',
    category: 'ai',
    platformType: 'dola',
    accountLabel: 'Dola AI Smart Calendar & Operations Bot',
    status: 'connected',
    iconType: 'dola',
    color: 'violet',
    details: {
      model: 'dola-assistant-v2',
      identifier: '@Dola_AIBot',
      lastActive: 'Just now',
      authMethod: 'BotToken',
      isMaskedSecret: true,
      secretPreview: 'dola_tok_••••••••••••94bQ',
      connectedGmail: 'wahyou.ilahi@gmail.com'
    }
  },
  {
    id: 'qwen',
    name: 'IA Qwen (Qwen 2.5 / Max)',
    category: 'ai',
    platformType: 'qwen',
    accountLabel: 'Alibaba Cloud DashScope (Qwen-Max)',
    status: 'connected',
    iconType: 'qwen',
    color: 'fuchsia',
    details: {
      model: 'qwen-2.5-72b',
      lastActive: '3m ago',
      authMethod: 'APIKey',
      isMaskedSecret: true,
      secretPreview: 'sk-qwen-dash••••••••••••77aF',
      connectedGmail: 'wahyou.ilahi@gmail.com'
    }
  }
];

export const INITIAL_CONVERSATIONS_BY_USER: Record<string, Conversation[]> = {
  // 1. Super Admin (Wahyu Ilahi)
  usr_super_1: [
    {
      id: 'conv_super_1',
      userId: 'usr_super_1',
      contactName: 'Ir. Budi Santoso (Mining Ops)',
      contactAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      contactNumberOrHandle: '+62 812-8877-6655',
      platform: 'whatsapp_1',
      platformType: 'whatsapp',
      lastMessage: 'Berapa perkiraan biaya sistem CCTV 8 Kamera dengan solar panel 200Wp?',
      lastMessageTimestamp: '10:45 AM',
      unreadCount: 2,
      priority: 'high',
      onlineStatus: 'online',
      isStarred: true,
      tags: ['Customer VIP', 'CCTV Proyek', 'Quotation'],
      notes: 'Klien dari PT Berau Minerals. Tertarik solusi mandiri energi tanpa genset.',
      verified: true
    },
    {
      id: 'conv_super_2',
      userId: 'usr_super_1',
      contactName: 'Siska Putri - Procurement Executive',
      contactAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      contactNumberOrHandle: '@siska_berau_procurement',
      platform: 'telegram',
      platformType: 'telegram',
      lastMessage: 'File dokumen PO dan draft kontrak MoU sudah saya kirimkan ke email dan bot ya mas.',
      lastMessageTimestamp: '09:30 AM',
      unreadCount: 1,
      priority: 'high',
      onlineStatus: 'away',
      isStarred: true,
      tags: ['Contracts', 'Procurement', 'Urgent'],
      notes: 'Butuh tanda tangan digital sebelum jam 16:00 WITA.',
      verified: true
    },
    {
      id: 'conv_super_3',
      userId: 'usr_super_1',
      contactName: 'Group: Core Engineering & AI Sync',
      contactAvatar: '',
      contactNumberOrHandle: 'tg-group-992014',
      platform: 'telegram',
      platformType: 'telegram',
      lastMessage: 'Rudy: Model comparison report sudah selesai dianalisa dengan AI Studio.',
      lastMessageTimestamp: 'Kemarin',
      unreadCount: 4,
      priority: 'medium',
      onlineStatus: 'online',
      isStarred: true,
      tags: ['Internal Group', 'Engineering', 'AI Sync'],
      notes: 'Grup koordinasi teknis tim AI dan Network Infrastructure.',
      verified: true
    }
  ],

  // 2. Administrator (Siti Rahmawati)
  usr_admin_1: [
    {
      id: 'conv_admin_1',
      userId: 'usr_admin_1',
      contactName: 'Rahmat Hidayat - Vendor Fiber Optic',
      contactAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      contactNumberOrHandle: '+62 812-3344-5566',
      platform: 'whatsapp_1',
      platformType: 'whatsapp',
      lastMessage: 'Pengiriman drum kabel FO ADSS 24-core sudah tiba di gudang logistik Tanjung Redeb Bu Siti.',
      lastMessageTimestamp: '11:15 AM',
      unreadCount: 1,
      priority: 'high',
      onlineStatus: 'online',
      isStarred: true,
      tags: ['Vendor FO', 'Logistik', 'Material'],
      notes: 'Pengadaan jalur backbone serat optik site timur.',
      verified: true
    },
    {
      id: 'conv_admin_2',
      userId: 'usr_admin_1',
      contactName: 'Dewi Lestari - CS Lead Mining Site B',
      contactAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      contactNumberOrHandle: '@dewi_cs_berau',
      platform: 'telegram',
      platformType: 'telegram',
      lastMessage: 'Bu, ada eskalasi tiket #TK-992 terkait kamera thermal di Pit 2 yang offline.',
      lastMessageTimestamp: '10:10 AM',
      unreadCount: 3,
      priority: 'high',
      onlineStatus: 'online',
      isStarred: false,
      tags: ['Helpdesk CS', 'Eskalasi', 'Tiket'],
      notes: 'Tiket bantuan operasional site B.',
      verified: true
    },
    {
      id: 'conv_admin_3',
      userId: 'usr_admin_1',
      contactName: 'Ahmad Faris (Enterprise Lead)',
      contactAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      contactNumberOrHandle: 'fb.me/ahmad.faris.enterprise',
      platform: 'messenger',
      platformType: 'messenger',
      lastMessage: 'Selamat siang admin, mohon informasi paket lisensi OmniDesk untuk 50 operator.',
      lastMessageTimestamp: 'Kemarin',
      unreadCount: 0,
      priority: 'medium',
      onlineStatus: 'offline',
      isStarred: false,
      tags: ['Inbound Enterprise', 'Lisensi'],
      notes: 'Calon mitra korporat sistem AI desk terpadu.',
      verified: false
    }
  ],

  // 3. User / Operator (Budi Santoso)
  usr_user_1: [
    {
      id: 'conv_user_1',
      userId: 'usr_user_1',
      contactName: 'Andi Tech Ops (Tower 3 PoE)',
      contactAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      contactNumberOrHandle: '+62 813-4455-6677',
      platform: 'whatsapp_2',
      platformType: 'whatsapp',
      lastMessage: 'Pak Budi, transmisi switch PoE di Tower 3 sudah online kembali setelah ganti batere LiFePO4.',
      lastMessageTimestamp: '08:15 AM',
      unreadCount: 0,
      priority: 'medium',
      onlineStatus: 'online',
      isStarred: true,
      tags: ['Field Tech', 'Maintenance', 'Tower PoE'],
      notes: 'Teknisi lapangan area tambang site Utara.',
      verified: true
    },
    {
      id: 'conv_user_2',
      userId: 'usr_user_1',
      contactName: 'Pak Joko - Pengawas Lapangan Pit 4',
      contactAvatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
      contactNumberOrHandle: '+62 811-7788-9900',
      platform: 'whatsapp_1',
      platformType: 'whatsapp',
      lastMessage: 'Mas Budi, tiang CCTV portable sudah siap ditarik ke Pit 4. Mohon pantau sinyal PTP-nya.',
      lastMessageTimestamp: '07:45 AM',
      unreadCount: 1,
      priority: 'high',
      onlineStatus: 'online',
      isStarred: false,
      tags: ['Pit 4', 'CCTV Relokasi', 'Wireless'],
      notes: 'Relokasi kamera mobile tambang.',
      verified: true
    },
    {
      id: 'conv_user_3',
      userId: 'usr_user_1',
      contactName: 'Hendra - Telemetri Solar Inverter',
      contactAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      contactNumberOrHandle: '@hendra_solar_ops',
      platform: 'telegram',
      platformType: 'telegram',
      lastMessage: 'Tegangan MPPT terpantau 28.4V. Pengisian baterai normal 100% full.',
      lastMessageTimestamp: '06:30 AM',
      unreadCount: 0,
      priority: 'low',
      onlineStatus: 'online',
      isStarred: false,
      tags: ['Telemetry', 'Solar', 'Battery'],
      notes: 'Log otomatis baterai off-grid.',
      verified: true
    }
  ],

  // 4. Guest / Demo Account (Tamu Demo)
  usr_guest_1: [
    {
      id: 'conv_guest_1',
      userId: 'usr_guest_1',
      contactName: 'OmniDesk Interactive Assistant (Demo Sandbox)',
      contactAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      contactNumberOrHandle: '+62 800-DEMO-2026',
      platform: 'whatsapp_1',
      platformType: 'whatsapp',
      lastMessage: 'Selamat datang di ruang obrolan privat Anda! Percakapan ini diisolasi khusus untuk akun Tamu Demo.',
      lastMessageTimestamp: '10:00 AM',
      unreadCount: 1,
      priority: 'medium',
      onlineStatus: 'online',
      isStarred: true,
      tags: ['Demo Mode', 'Sandbox', 'Private Chat'],
      notes: 'Sesi sandbox untuk evaluasi fitur interaktif OmniDesk.',
      verified: true
    },
    {
      id: 'conv_guest_2',
      userId: 'usr_guest_1',
      contactName: 'Demo Community Feedback Bot',
      contactAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      contactNumberOrHandle: '@omnidesk_demo_bot',
      platform: 'telegram',
      platformType: 'telegram',
      lastMessage: 'Ketik pesan untuk menguji integrasi Telegram Bot secara aman di ruang privat ini.',
      lastMessageTimestamp: '09:00 AM',
      unreadCount: 0,
      priority: 'low',
      onlineStatus: 'online',
      isStarred: false,
      tags: ['Bot Test', 'Demo'],
      notes: 'Bot demo pengujian integrasi.',
      verified: true
    }
  ]
};

export const INITIAL_CONVERSATIONS: Conversation[] = INITIAL_CONVERSATIONS_BY_USER.usr_super_1;

export const INITIAL_MESSAGES_BY_USER: Record<string, Record<string, ChatMessage[]>> = {
  // 1. Wahyu Ilahi (Super Admin)
  usr_super_1: {
    conv_super_1: [
      {
        id: 'm_s1',
        conversationId: 'conv_super_1',
        userId: 'usr_super_1',
        sender: 'them',
        text: 'Selamat pagi Pak Admin OmniDesk, saya Budi dari Berau. Mau konsultasi paket instalasi.',
        timestamp: '10:35 AM',
        status: 'read',
        platform: 'whatsapp_1'
      },
      {
        id: 'm_s2',
        conversationId: 'conv_super_1',
        userId: 'usr_super_1',
        sender: 'me',
        text: 'Selamat pagi Pak Budi! Tentu, ada yang bisa kami bantu terkait sistem monitoring komunikasi atau hardware IoT?',
        timestamp: '10:38 AM',
        status: 'read',
        platform: 'whatsapp_1'
      },
      {
        id: 'm_s3',
        conversationId: 'conv_super_1',
        userId: 'usr_super_1',
        sender: 'them',
        text: 'Kami ada site remote tambang tanpa aliran PLN. Rencana pasang 8 kamera PTZ 4K dan transmisi wireless PTP ke command center.',
        timestamp: '10:41 AM',
        status: 'read',
        platform: 'whatsapp_1'
      },
      {
        id: 'm_s4',
        conversationId: 'conv_super_1',
        userId: 'usr_super_1',
        sender: 'them',
        text: 'Berapa perkiraan biaya sistem CCTV 8 Kamera dengan solar panel 200Wp dan baterai LiFePO4?',
        timestamp: '10:45 AM',
        status: 'read',
        platform: 'whatsapp_1'
      }
    ],
    conv_super_2: [
      {
        id: 'm_s2_1',
        conversationId: 'conv_super_2',
        userId: 'usr_super_1',
        sender: 'them',
        text: 'Halo mas, dokumen PO #PO-2026-088 sudah kami terbitkan di portal.',
        timestamp: '09:10 AM',
        status: 'read',
        platform: 'telegram'
      },
      {
        id: 'm_s2_2',
        conversationId: 'conv_super_2',
        userId: 'usr_super_1',
        sender: 'me',
        text: 'Terima kasih Bu Siska, saya cek di sistem billing ya.',
        timestamp: '09:15 AM',
        status: 'read',
        platform: 'telegram'
      },
      {
        id: 'm_s2_3',
        conversationId: 'conv_super_2',
        userId: 'usr_super_1',
        sender: 'them',
        text: 'File dokumen PO dan draft kontrak MoU sudah saya kirimkan ke email dan bot ya mas.',
        timestamp: '09:30 AM',
        status: 'delivered',
        platform: 'telegram',
        attachments: [
          {
            id: 'att_1',
            name: 'Draft_Kontrak_MoU_OmniDesk_Berau.pdf',
            type: 'document',
            url: '#',
            size: '2.4 MB'
          }
        ]
      }
    ],
    conv_super_3: [
      {
        id: 'm_s3_1',
        conversationId: 'conv_super_3',
        userId: 'usr_super_1',
        sender: 'them',
        text: 'Rudy: Model comparison report sudah selesai dianalisa dengan AI Studio.',
        timestamp: 'Kemarin 19:20',
        status: 'read',
        platform: 'telegram'
      }
    ]
  },

  // 2. Siti Rahmawati (Admin)
  usr_admin_1: {
    conv_admin_1: [
      {
        id: 'm_a1_1',
        conversationId: 'conv_admin_1',
        userId: 'usr_admin_1',
        sender: 'them',
        text: 'Selamat pagi Bu Siti, konfirmasi pengiriman material kabel serat optik.',
        timestamp: '11:00 AM',
        status: 'read',
        platform: 'whatsapp_1'
      },
      {
        id: 'm_a1_2',
        conversationId: 'conv_admin_1',
        userId: 'usr_admin_1',
        sender: 'me',
        text: 'Halo Pak Rahmat, apakah surat jalan dan hasil uji OTDR sudah disertakan?',
        timestamp: '11:05 AM',
        status: 'read',
        platform: 'whatsapp_1'
      },
      {
        id: 'm_a1_3',
        conversationId: 'conv_admin_1',
        userId: 'usr_admin_1',
        sender: 'them',
        text: 'Pengiriman drum kabel FO ADSS 24-core sudah tiba di gudang logistik Tanjung Redeb Bu Siti.',
        timestamp: '11:15 AM',
        status: 'read',
        platform: 'whatsapp_1'
      }
    ],
    conv_admin_2: [
      {
        id: 'm_a2_1',
        conversationId: 'conv_admin_2',
        userId: 'usr_admin_1',
        sender: 'them',
        text: 'Bu Siti, mohon arahan penanganan tiket Pit 2.',
        timestamp: '10:05 AM',
        status: 'read',
        platform: 'telegram'
      },
      {
        id: 'm_a2_2',
        conversationId: 'conv_admin_2',
        userId: 'usr_admin_1',
        sender: 'them',
        text: 'Bu, ada eskalasi tiket #TK-992 terkait kamera thermal di Pit 2 yang offline.',
        timestamp: '10:10 AM',
        status: 'read',
        platform: 'telegram'
      }
    ],
    conv_admin_3: [
      {
        id: 'm_a3_1',
        conversationId: 'conv_admin_3',
        userId: 'usr_admin_1',
        sender: 'them',
        text: 'Selamat siang admin, mohon informasi paket lisensi OmniDesk untuk 50 operator.',
        timestamp: 'Kemarin 14:20',
        status: 'read',
        platform: 'messenger'
      }
    ]
  },

  // 3. Budi Santoso (User / Operator)
  usr_user_1: {
    conv_user_1: [
      {
        id: 'm_u1_1',
        conversationId: 'conv_user_1',
        userId: 'usr_user_1',
        sender: 'them',
        text: 'Pagi Mas Budi, teknisi sudah di lokasi Tower 3.',
        timestamp: '08:00 AM',
        status: 'read',
        platform: 'whatsapp_2'
      },
      {
        id: 'm_u1_2',
        conversationId: 'conv_user_1',
        userId: 'usr_user_1',
        sender: 'me',
        text: 'Siap Mas Andi, cek tegangan terminal DC sebelum hidupkan switch PoE ya.',
        timestamp: '08:05 AM',
        status: 'read',
        platform: 'whatsapp_2'
      },
      {
        id: 'm_u1_3',
        conversationId: 'conv_user_1',
        userId: 'usr_user_1',
        sender: 'them',
        text: 'Pak Budi, transmisi switch PoE di Tower 3 sudah online kembali setelah ganti batere LiFePO4.',
        timestamp: '08:15 AM',
        status: 'read',
        platform: 'whatsapp_2'
      }
    ],
    conv_user_2: [
      {
        id: 'm_u2_1',
        conversationId: 'conv_user_2',
        userId: 'usr_user_1',
        sender: 'them',
        text: 'Mas Budi, tiang CCTV portable sudah siap ditarik ke Pit 4. Mohon pantau sinyal PTP-nya.',
        timestamp: '07:45 AM',
        status: 'read',
        platform: 'whatsapp_1'
      }
    ],
    conv_user_3: [
      {
        id: 'm_u3_1',
        conversationId: 'conv_user_3',
        userId: 'usr_user_1',
        sender: 'them',
        text: 'Tegangan MPPT terpantau 28.4V. Pengisian baterai normal 100% full.',
        timestamp: '06:30 AM',
        status: 'read',
        platform: 'telegram'
      }
    ]
  },

  // 4. Guest / Demo Account (Tamu Demo)
  usr_guest_1: {
    conv_guest_1: [
      {
        id: 'm_g1_1',
        conversationId: 'conv_guest_1',
        userId: 'usr_guest_1',
        sender: 'them',
        text: 'Selamat datang di ruang obrolan privat Anda! Percakapan ini diisolasi khusus untuk akun Tamu Demo.',
        timestamp: '10:00 AM',
        status: 'read',
        platform: 'whatsapp_1'
      }
    ],
    conv_guest_2: [
      {
        id: 'm_g2_1',
        conversationId: 'conv_guest_2',
        userId: 'usr_guest_1',
        sender: 'them',
        text: 'Ketik pesan untuk menguji integrasi Telegram Bot secara aman di ruang privat ini.',
        timestamp: '09:00 AM',
        status: 'read',
        platform: 'telegram'
      }
    ]
  }
};

export const INITIAL_MESSAGES: Record<string, ChatMessage[]> = INITIAL_MESSAGES_BY_USER.usr_super_1;

export const INITIAL_AI_THREADS_BY_USER: Record<string, AIThread[]> = {
  usr_super_1: [
    {
      id: 'thread_super_1',
      userId: 'usr_super_1',
      provider: 'aistudio',
      title: 'Sizing Panel Surya & CCTV Off-Grid',
      model: 'gemini-3.7-flash',
      updatedAt: '10:30 AM',
      messages: [
        {
          id: 'aim_s1',
          role: 'user',
          content: 'Jelaskan cara membuat sistem CCTV menggunakan solar panel untuk lokasi tambang tanpa PLN.',
          timestamp: '10:28 AM',
          provider: 'aistudio',
          model: 'gemini-3.7-flash'
        },
        {
          id: 'aim_s2',
          role: 'assistant',
          content: `### Rekomendasi Teknis Sistem CCTV Solar Panel Mandiri Energi

**1. Analisis Beban Konsumsi:**
- 8 Kamera IP PTZ 4K @ 15W = 120W
- 1 Switch Industrial PoE + Router = 35W
- Total Konsumsi Berjalan: **155 Watt** (~3.72 kWh per hari)

**2. Rekomendasi Solar Array & Baterai:**
- **Panel Surya:** 3x 450Wp Mono Half-Cut Tier-1 (Total 1.350 Wp).
- **Baterai Storage:** Baterai LiFePO4 24V 400Ah (Daya cadangan 2 hari otonom tanpa sinar matahari).
- **Solar Controller:** Smart MPPT 60A/100V dengan protokol telemetri RS485.`,
          timestamp: '10:30 AM',
          provider: 'aistudio',
          model: 'gemini-3.7-flash',
          tokenUsage: { promptTokens: 32, completionTokens: 184, totalTokens: 216 },
          durationMs: 1140
        }
      ]
    },
    {
      id: 'thread_super_2',
      userId: 'usr_super_1',
      provider: 'chatgpt',
      title: 'Optimalisasi Query PostgreSQL & Prisma',
      model: 'gpt-4o',
      updatedAt: 'Kemarin',
      messages: [
        {
          id: 'aim_s3',
          role: 'user',
          content: 'Bagaimana cara mengindeks tabel Message dan Conversation di PostgreSQL untuk kecepatan real-time?',
          timestamp: 'Kemarin',
          provider: 'chatgpt',
          model: 'gpt-4o'
        },
        {
          id: 'aim_s4',
          role: 'assistant',
          content: `Gunakan indeks majemuk B-Tree pada \`(user_id, conversation_id, timestamp DESC)\` dan BRIN indeks untuk log audit historis.`,
          timestamp: 'Kemarin',
          provider: 'chatgpt',
          model: 'gpt-4o'
        }
      ]
    }
  ],

  usr_admin_1: [
    {
      id: 'thread_admin_1',
      userId: 'usr_admin_1',
      provider: 'claude',
      title: 'Penyusunan SOP Respon CS Eskalasi',
      model: 'claude-3-5-sonnet',
      updatedAt: '11:00 AM',
      messages: [
        {
          id: 'aim_a1',
          role: 'user',
          content: 'Buatkan alur eskalasi penanganan komplain downtime komunikasi site pertambangan.',
          timestamp: '10:55 AM',
          provider: 'claude',
          model: 'claude-3-5-sonnet'
        },
        {
          id: 'aim_a2',
          role: 'assistant',
          content: `### Matriks Eskalasi Insiden Operasional
1. **Tier 1 Helpdesk (0-15 Menit):** Validasi nomor site dan restart adapter.
2. **Tier 2 Network Admin (15-45 Menit):** Cek link wireless PTP dan tegangan MPPT.
3. **Tier 3 Field Dispatch (>45 Menit):** Mobilisasi teknisi dengan suku cadang.`,
          timestamp: '11:00 AM',
          provider: 'claude',
          model: 'claude-3-5-sonnet'
        }
      ]
    }
  ],

  usr_user_1: [
    {
      id: 'thread_user_1',
      userId: 'usr_user_1',
      provider: 'aistudio',
      title: 'Troubleshooting Switch PoE Tower 3',
      model: 'gemini-3.7-flash',
      updatedAt: '08:20 AM',
      messages: [
        {
          id: 'aim_u1',
          role: 'user',
          content: 'Switch PoE drop tegangan saat malam hari ketika solar panel tidak menghasilkan daya.',
          timestamp: '08:18 AM',
          provider: 'aistudio',
          model: 'gemini-3.7-flash'
        },
        {
          id: 'aim_u2',
          role: 'assistant',
          content: `Periksa parameter Low Voltage Disconnect (LVD) pada MPPT solar charger controller dan pastikan internal resistance sel baterai LiFePO4 seimbang.`,
          timestamp: '08:20 AM',
          provider: 'aistudio',
          model: 'gemini-3.7-flash'
        }
      ]
    }
  ],

  usr_guest_1: [
    {
      id: 'thread_guest_1',
      userId: 'usr_guest_1',
      provider: 'aistudio',
      title: 'Demo AI Interactive Overview',
      model: 'gemini-3.7-flash',
      updatedAt: '10:05 AM',
      messages: [
        {
          id: 'aim_g1',
          role: 'user',
          content: 'Halo! Apa saja fitur unggulan OmniDesk AI Gateway?',
          timestamp: '10:02 AM',
          provider: 'aistudio',
          model: 'gemini-3.7-flash'
        },
        {
          id: 'aim_g2',
          role: 'assistant',
          content: `Selamat datang di OmniDesk AI Gateway! Fitur unggulan meliputi: Multi-channel Unified Inbox (WhatsApp, Telegram, Messenger), Multi-Model AI comparison secara paralel, dan isolasi privasi obrolan antar pengguna secara ketat.`,
          timestamp: '10:05 AM',
          provider: 'aistudio',
          model: 'gemini-3.7-flash'
        }
      ]
    }
  ]
};

export const INITIAL_PROMPTS: PromptTemplate[] = [
  {
    id: 'p_1',
    title: 'Arsitektur CCTV Mandiri Solar Panel & Baterai',
    category: 'CCTV & Solar',
    content: 'Jelaskan secara detail spesifikasi teknik, perhitungan daya harian (Wh), kapasitas panel surya mono-perc, sizing baterai LiFePO4, dan konfigurasi MPPT controller untuk sistem 8 kamera IP PTZ 4K yang bekerja 24/7 di area remote tanpa PLN.',
    description: 'Panduan teknis dan kalkulasi daya lengkap untuk sistem monitoring solar off-grid.',
    tags: ['CCTV', 'Solar Panel', 'MPPT', 'LiFePO4', 'Off-Grid'],
    isFavorite: true,
    usageCount: 48,
    createdAt: '2026-08-15'
  },
  {
    id: 'p_2',
    title: 'Troubleshooting Jaringan IP Camera & NVR Loss',
    category: 'Technical',
    content: 'Buatkan langkah sistematis (Step-by-Step Diagnostic Tree) untuk mendiagnosis kamera IP yang intermittent atau packet drop pada link Wireless Point-to-Point 5.8GHz, termasuk pengecekan PoE budget, MTU size, dan bit-rate compression H.265.',
    description: 'Diagnosis mendalam untuk masalah video freeze dan network latency kamera pengawas.',
    tags: ['Network', 'NVR', 'PoE', 'PTP', 'Troubleshooting'],
    isFavorite: true,
    usageCount: 32,
    createdAt: '2026-08-18'
  },
  {
    id: 'p_3',
    title: 'Penawaran Bisnis & Quotation Enterprise',
    category: 'Marketing',
    content: 'Susun draf surat penawaran resmi (Executive Business Proposal) untuk solusi terpadu OmniDesk AI Dashboard & Unified Communications bagi perusahaan pertambangan, mencakup nilai tambah keamanan data, enkripsi end-to-end, dan otomatisasi CS multi-channel.',
    description: 'Template surat penawaran profesional dengan penekanan ROI dan security.',
    tags: ['Proposal', 'Quotation', 'Enterprise', 'B2B'],
    isFavorite: false,
    usageCount: 19,
    createdAt: '2026-08-20'
  },
  {
    id: 'p_4',
    title: 'Code Review & Security Audit React/Node.js',
    category: 'Programming',
    content: 'Lakukan code review komprehensif terhadap arsitektur Express.js dan React TypeScript berikut. Identifikasi potensi kerentanan keamanan (OWASP Top 10, Injection, Secret Leakage), optimasi performa state management, dan kepatuhan terhadap Clean Architecture.',
    description: 'Audit keamanan dan standar rekayasa perangkat lunak fullstack modern.',
    tags: ['React', 'Node.js', 'Security', 'OWASP', 'Architecture'],
    isFavorite: true,
    usageCount: 64,
    createdAt: '2026-08-22'
  },
  {
    id: 'p_5',
    title: 'SOP Manajemen Insiden TI & Eskalasi',
    category: 'Management',
    content: 'Buatkan Standard Operating Procedure (SOP) insiden downtime server dan jaringan komunikasi untuk Tim IT Support level 1, 2, dan 3 dengan SLA respon maksimal 15 menit dan mitigasi 1 jam.',
    description: 'Prosedur operasional baku tanggap darurat IT Infrastructure.',
    tags: ['SOP', 'ITIL', 'Incident Response', 'SLA'],
    isFavorite: false,
    usageCount: 15,
    createdAt: '2026-08-24'
  },
  {
    id: 'p_6',
    title: 'Professional English Translation & Localization',
    category: 'Translation',
    content: 'Translate the following Indonesian technical documentation into formal, polished international engineering English, preserving technical industry jargon (e.g. telemetry, load balancing, fault tolerance, encrypted payload).',
    description: 'Penerjemahan dokumen teknis ke bahasa Inggris korporat standar internasional.',
    tags: ['Translation', 'Documentation', 'Technical English'],
    isFavorite: false,
    usageCount: 27,
    createdAt: '2026-08-25'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log_1',
    action: 'LOGIN',
    actor: 'Super Admin (wahyu.ilahi@beraucoal.co.id)',
    details: 'User authenticated via Secure Session JWT with MFA',
    ipAddress: '182.253.14.88',
    timestamp: 'Today, 10:30:14 AM',
    status: 'SUCCESS'
  },
  {
    id: 'log_2',
    action: 'CONNECT_INTEGRATION',
    actor: 'System Adapter',
    details: 'WhatsApp Business 1 instance session verified and socket connected',
    ipAddress: 'Internal Socket.io',
    timestamp: 'Today, 10:30:20 AM',
    status: 'SUCCESS'
  },
  {
    id: 'log_3',
    action: 'AI_REQUEST',
    actor: 'Super Admin',
    details: 'AI Compare broadcast executed for 5 providers (Prompt ID: p_1)',
    ipAddress: '182.253.14.88',
    timestamp: 'Today, 10:35:42 AM',
    status: 'SUCCESS'
  },
  {
    id: 'log_4',
    action: 'SEND_MESSAGE',
    actor: 'Super Admin',
    details: 'Outbound response sent to Ir. Budi Santoso on WhatsApp 1',
    ipAddress: '182.253.14.88',
    timestamp: 'Today, 10:38:05 AM',
    status: 'SUCCESS'
  },
  {
    id: 'log_5',
    action: 'CHANGE_SETTINGS',
    actor: 'Super Admin',
    details: 'Updated AI model temperature threshold and encrypted secret masking',
    ipAddress: '182.253.14.88',
    timestamp: 'Yesterday, 16:45:10',
    status: 'SUCCESS'
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif_1',
    title: 'New High-Priority Message',
    message: 'Ir. Budi Santoso sent a request on WhatsApp 1 regarding 8-Camera CCTV Solar System.',
    type: 'info',
    timestamp: '10:45 AM',
    read: false,
    platform: 'whatsapp_1',
    link: 'inbox'
  },
  {
    id: 'notif_2',
    title: 'Document PO Received',
    message: 'Siska Putri uploaded Draft_Kontrak_MoU_OmniDesk_Berau.pdf via Telegram Bot.',
    type: 'success',
    timestamp: '09:30 AM',
    read: false,
    platform: 'telegram',
    link: 'inbox'
  },
  {
    id: 'notif_3',
    title: 'AI Multi-Compare Ready',
    message: 'Google AI Studio & Claude 3.5 completed simultaneous response generation in 1.4s.',
    type: 'info',
    timestamp: '08:50 AM',
    read: true,
    platform: 'aistudio',
    link: 'ai-compare'
  },
  {
    id: 'notif_4',
    title: 'System Security Health',
    message: 'All 9 integration credentials are encrypted with AES-256-GCM hardware key.',
    type: 'success',
    timestamp: 'Yesterday',
    read: true,
    link: 'security'
  }
];

export const INITIAL_USERS: AppUser[] = [
  {
    id: 'usr_super_1',
    name: 'Wahyu Ilahi',
    email: 'wahyu.ilahi@beraucoal.co.id',
    username: 'superadmin',
    password: 'SuperAdmin@2026!',
    role: 'super_admin',
    status: 'active',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    department: 'IT Infrastructure & Enterprise Architecture',
    phone: '+62 812-5500-1122',
    lastLogin: 'Just now (182.253.14.88)',
    createdAt: '2026-01-01',
    twoFactorEnabled: true,
    notes: 'Primary Master Root Administrator. Full system control.'
  },
  {
    id: 'usr_admin_1',
    name: 'Siti Rahmawati, S.Kom',
    email: 'siti.rahmawati@beraucoal.co.id',
    username: 'admin_siti',
    password: 'AdminPass#2026',
    role: 'admin',
    status: 'active',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    department: 'Operations & Customer Service Supervisor',
    phone: '+62 813-4422-9988',
    lastLogin: 'Today, 08:30 AM',
    createdAt: '2026-01-15',
    twoFactorEnabled: true,
    notes: 'Operations Admin. Manages daily communications, AI routing, and staff accounts.'
  },
  {
    id: 'usr_user_1',
    name: 'Budi Santoso',
    email: 'budi.santoso@beraucoal.co.id',
    username: 'user_budi',
    password: 'UserPass123!',
    role: 'user',
    status: 'active',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    department: 'Technical Support & Dispatch Desk',
    phone: '+62 811-3322-7711',
    lastLogin: 'Today, 10:15 AM',
    createdAt: '2026-02-01',
    twoFactorEnabled: false,
    notes: 'Support operator. Responds to WhatsApp/Telegram messages and uses AI templates.'
  },
  {
    id: 'usr_guest_1',
    name: 'Tamu Demo & Auditor',
    email: 'guest.visitor@example.com',
    username: 'guest',
    password: 'Guest@2026',
    role: 'guest',
    status: 'active',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    department: 'External Audit / Evaluation Guest',
    phone: '+62 819-0000-1111',
    lastLogin: 'Yesterday, 14:00 PM',
    createdAt: '2026-02-20',
    twoFactorEnabled: false,
    notes: 'Read-only preview user. Allowed to browse chats and test AI with 15 queries/day.'
  }
];

