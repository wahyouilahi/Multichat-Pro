import React from 'react';

export type BrandType = 
  | 'whatsapp' 
  | 'whatsapp_1' 
  | 'whatsapp_2' 
  | 'telegram' 
  | 'messenger' 
  | 'aistudio' 
  | 'gemini' 
  | 'chatgpt' 
  | 'openai' 
  | 'chatgpt_1'
  | 'chatgpt_2'
  | 'claude' 
  | 'claude_1'
  | 'claude_2'
  | 'anthropic' 
  | 'dola' 
  | 'qwen' 
  | 'gmail';

interface BrandIconProps {
  name: BrandType | string;
  size?: number;
  className?: string;
  variant?: 'flat' | 'badge' | 'avatar';
}

export const BrandIcon: React.FC<BrandIconProps> = ({ 
  name, 
  size = 20, 
  className = '',
  variant = 'flat' 
}) => {
  const normalized = (name || '').toLowerCase().trim();

  // 1. WHATSAPP LOGO (Official Green Speech Bubble with Phone)
  if (normalized === 'whatsapp' || normalized === 'whatsapp_1' || normalized === 'whatsapp_2') {
    return (
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="WhatsApp Logo"
      >
        <circle cx="12" cy="12" r="12" fill="#25D366" />
        <path 
          d="M17.5 14.3c-.3-.1-1.7-.8-1.9-.9-.3-.1-.5-.1-.7.1s-.8.9-.9 1.1-.3.2-.6.1c-.3-.1-1.3-.5-2.5-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.3 0-.5s-.7-1.7-.9-2.3c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1.1 1.1-1.1 2.6s1.1 3 1.3 3.3c.2.2 2.2 3.4 5.3 4.8.7.3 1.3.5 1.8.7.8.2 1.5.2 2 .1.6-.1 1.7-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4z" 
          fill="#FFFFFF" 
        />
        <path 
          fillRule="evenodd" 
          clipRule="evenodd" 
          d="M12 4.2c-4.3 0-7.8 3.5-7.8 7.8 0 1.4.4 2.7 1.1 3.9L4 20l4.3-1.1c1.1.6 2.4 1 3.7 1 4.3 0 7.8-3.5 7.8-7.8 0-4.3-3.5-7.9-7.8-7.9zm0 14.3c-1.2 0-2.3-.3-3.3-.9l-.2-.1-2.5.7.7-2.4-.2-.3c-.7-1-1-2.2-1-3.5 0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5-2.9 6.5-6.5 6.5z" 
          fill="#FFFFFF" 
        />
      </svg>
    );
  }

  // 2. TELEGRAM LOGO (Official Blue Circle with White Paper Plane)
  if (normalized === 'telegram') {
    return (
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="Telegram Logo"
      >
        <circle cx="12" cy="12" r="12" fill="#229ED9" />
        <path 
          d="M5.5 11.8l11.4-4.5c.5-.2 1 .1.8.7l-1.9 9.1c-.1.6-.6.8-1.1.5l-3.1-2.3-1.5 1.4c-.2.2-.4.3-.7.3l.2-3.2 5.8-5.3c.3-.2-.1-.4-.4-.2l-7.2 4.6-3.1-1c-.6-.2-.6-.6.1-.9z" 
          fill="#FFFFFF" 
        />
      </svg>
    );
  }

  // 3. MESSENGER LOGO (Official Vibrant Gradient Speech Bubble with Lightning Bolt)
  if (normalized === 'messenger') {
    return (
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="Messenger Logo"
      >
        <defs>
          <linearGradient id="msg-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0078FF" />
            <stop offset="45%" stopColor="#A033FF" />
            <stop offset="90%" stopColor="#FF5280" />
            <stop offset="100%" stopColor="#FF7061" />
          </linearGradient>
        </defs>
        <path 
          d="M12 2C6.48 2 2 6.18 2 11.34c0 2.94 1.44 5.56 3.7 7.23v3.43l3.32-1.83c.95.27 1.95.41 2.98.41 5.52 0 10-4.18 10-9.34S17.52 2 12 2z" 
          fill="url(#msg-grad)" 
        />
        <path 
          d="M6.8 13.6l3.5-3.7 2.1 2.1 4-3.8-3.5 3.7-2.1-2.1-4 3.8z" 
          fill="#FFFFFF" 
        />
      </svg>
    );
  }

  // 4. GOOGLE AI STUDIO / GEMINI (Official 4-point Diamond Starburst with Google AI Gradient)
  if (normalized === 'aistudio' || normalized === 'gemini') {
    return (
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="Google AI Studio Logo"
      >
        <defs>
          <linearGradient id="gemini-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4285F4" />
            <stop offset="30%" stopColor="#9B51E0" />
            <stop offset="70%" stopColor="#D96570" />
            <stop offset="100%" stopColor="#1EA1F2" />
          </linearGradient>
        </defs>
        <circle cx="12" cy="12" r="12" fill="#0F172A" />
        <path 
          d="M12 3c0 4.97 4.03 9 9 9-4.97 0-9 4.03-9 9 0-4.97-4.03-9-9-9 4.97 0 9-4.03 9-9z" 
          fill="url(#gemini-grad)" 
        />
        <circle cx="18" cy="6" r="1.5" fill="#38BDF8" />
        <circle cx="6" cy="18" r="1" fill="#818CF8" />
      </svg>
    );
  }

  // 5. CHATGPT / OPENAI (Official Teal Emblem with Rosette / Swirl Knot)
  if (normalized === 'chatgpt' || normalized === 'openai' || normalized === 'chatgpt_1' || normalized === 'chatgpt_2') {
    return (
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="ChatGPT Logo"
      >
        <circle cx="12" cy="12" r="12" fill="#10A37F" />
        <path 
          d="M17.4 10.3a3.5 3.5 0 0 0-.3-2.6 3.6 3.6 0 0 0-3.3-1.8 3.5 3.5 0 0 0-2.4 1 3.5 3.5 0 0 0-2.8.5 3.5 3.5 0 0 0-1.8 2.8 3.5 3.5 0 0 0 .5 2.8 3.5 3.5 0 0 0 .3 2.6 3.6 3.6 0 0 0 3.3 1.8 3.5 3.5 0 0 0 2.4-1 3.5 3.5 0 0 0 2.8-.5 3.5 3.5 0 0 0 1.8-2.8 3.5 3.5 0 0 0-.5-2.8zm-5.4 7.2a2.3 2.3 0 0 1-1.6-.7l.9-.5a1.4 1.4 0 0 0 1.5.1 1.4 1.4 0 0 0 .7-1.2v-2.3l1.1.6v2.1a2.4 2.4 0 0 1-2.6 1.9zm-4.3-2.5a2.3 2.3 0 0 1-.3-1.8l.9.5a1.4 1.4 0 0 0 .7 1.3 1.4 1.4 0 0 0 1.4 0l2-1.1v1.2l-1.9 1.1a2.4 2.4 0 0 1-2.8-1.2zm-1-4.9a2.3 2.3 0 0 1 1.3-1.2v1a1.4 1.4 0 0 0-.8 1.1 1.4 1.4 0 0 0 .7 1.2l2 1.2-1 .6-1.8-1.1a2.4 2.4 0 0 1-.4-2.8zm7.3-1.6l-2 1.1v-1.2l1.9-1.1a2.4 2.4 0 0 1 2.8 1.2 2.3 2.3 0 0 1 .3 1.8l-.9-.5a1.4 1.4 0 0 0-.7-1.3 1.4 1.4 0 0 0-1.4 0zm1.8 4.3a1.4 1.4 0 0 0 .8-1.1 1.4 1.4 0 0 0-.7-1.2l-2-1.2 1-.6 1.8 1.1a2.4 2.4 0 0 1 .4 2.8 2.3 2.3 0 0 1-1.3 1.2v-1zm-4.4.8l-1.1-.6 1.1-.6 1.1.6-1.1.6z" 
          fill="#FFFFFF" 
        />
      </svg>
    );
  }

  // 6. CLAUDE / ANTHROPIC (Official Warm Terracotta / Coral Starburst / Asterism)
  if (normalized === 'claude' || normalized === 'anthropic' || normalized === 'claude_1' || normalized === 'claude_2') {
    return (
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="Claude AI Logo"
      >
        <circle cx="12" cy="12" r="12" fill="#D97757" />
        <path 
          d="M12 4.5l1.3 4.2 4.2-1.3-2.6 3.6 4.1 1.5-4.1 1.5 2.6 3.6-4.2-1.3-1.3 4.2-1.3-4.2-4.2 1.3 2.6-3.6-4.1-1.5 4.1-1.5-2.6-3.6 4.2 1.3L12 4.5z" 
          fill="#FFFFFF" 
        />
      </svg>
    );
  }

  // 7. DOLA (Official Stylized Orange/Violet Rabbit AI Assistant Mascot)
  if (normalized === 'dola') {
    return (
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="Dola Logo"
      >
        <circle cx="12" cy="12" r="12" fill="#7C3AED" />
        {/* Dola Rabbit Ear Left */}
        <path 
          d="M8.2 4.5c-.8 0-1.4 1.2-1.2 2.6l.8 5.2c.4.1.8.2 1.2.2.4 0 .8-.1 1.2-.2l.8-5.2c.2-1.4-.4-2.6-1.2-2.6s-.8.7-.8 1.4-.2-1.4-.8-1.4z" 
          fill="#FF9E2C" 
        />
        {/* Dola Rabbit Ear Right */}
        <path 
          d="M15.8 4.5c.8 0 1.4 1.2 1.2 2.6l-.8 5.2c-.4.1-.8.2-1.2.2-.4 0-.8-.1-1.2-.2l-.8-5.2c-.2-1.4.4-2.6 1.2-2.6s.8.7.8 1.4.2-1.4.8-1.4z" 
          fill="#FF9E2C" 
        />
        {/* Dola Face Bubble */}
        <circle cx="12" cy="14" r="5.5" fill="#FFAE34" />
        {/* Eyes */}
        <circle cx="10" cy="13.5" r="0.9" fill="#311042" />
        <circle cx="14" cy="13.5" r="0.9" fill="#311042" />
        {/* Nose & Smile */}
        <path 
          d="M11.5 15.2c.3.2.7.2 1 0" 
          stroke="#311042" 
          strokeWidth="0.8" 
          strokeLinecap="round" 
        />
      </svg>
    );
  }

  // 8. QWEN (Official Alibaba Qwen Purple & Cyan Geometric Hexagon Prism)
  if (normalized === 'qwen') {
    return (
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="Qwen Logo"
      >
        <defs>
          <linearGradient id="qwen-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="50%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        <circle cx="12" cy="12" r="12" fill="url(#qwen-grad)" />
        {/* Qwen Isometric Hex Prism */}
        <path 
          d="M12 5.5l5.5 3.2v6.4L12 18.5 6.5 15.1V8.7L12 5.5z" 
          fill="#FFFFFF" 
          fillOpacity="0.9" 
        />
        <path 
          d="M12 5.5l5.5 3.2-5.5 3.2-5.5-3.2L12 5.5z" 
          fill="#FFFFFF" 
        />
        <path 
          d="M12 11.9v6.6l5.5-3.4V8.7L12 11.9z" 
          fill="#E2E8F0" 
        />
        <path 
          d="M12 11.9v6.6L6.5 15.1V8.7l5.5 3.2z" 
          fill="#CBD5E1" 
        />
        <circle cx="12" cy="12" r="1.8" fill="#7C3AED" />
      </svg>
    );
  }

  // 9. GMAIL (Official Google 4-Color Envelope M)
  if (normalized === 'gmail') {
    return (
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="Gmail Logo"
      >
        <circle cx="12" cy="12" r="12" fill="#FFFFFF" />
        <path d="M6 8.5v7c0 .55.45 1 1 1h1.5v-6L12 13l3.5-2.5v6H17c.55 0 1-.45 1-1v-7c0-.9-.98-1.45-1.74-.96L12 10 7.74 7.54C6.98 7.05 6 7.6 6 8.5z" fill="#EA4335" />
        <path d="M6 8.5v1.8l6 3.7 6-3.7V8.5c0-.9-.98-1.45-1.74-.96L12 10 7.74 7.54C6.98 7.05 6 7.6 6 8.5z" fill="#EA4335" />
        <path d="M6 10.3V15.5c0 .55.45 1 1 1h1.5V11.5L6 10.3z" fill="#4285F4" />
        <path d="M15.5 11.5v5H17c.55 0 1-.45 1-1v-5.2l-2.5 1.2z" fill="#34A853" />
        <path d="M8.5 11.5L12 13.8l3.5-2.3V9.3L12 11.6 8.5 9.3v2.2z" fill="#FBBC05" />
      </svg>
    );
  }

  // Default fallback
  return (
    <div 
      style={{ width: size, height: size }}
      className={`rounded-full bg-blue-600 flex items-center justify-center text-white text-[10px] font-bold ${className}`}
    >
      {normalized.charAt(0).toUpperCase() || 'A'}
    </div>
  );
};
