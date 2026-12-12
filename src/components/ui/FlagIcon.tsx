import type { SupportedLanguage } from '@/src/utils/portfolio';

export const LANGUAGE_SHORT_CODE: Record<SupportedLanguage, string> = {
  en: 'EN',
  id: 'ID',
  'zh-CN': 'CN',
  ja: 'JP',
  ko: 'KR',
  ru: 'RU',
};

interface FlagIconProps {
  code: SupportedLanguage;
  className?: string;
  ringClassName?: string;
}

export default function FlagIcon({
  code,
  className = 'h-3.5 w-5 shrink-0',
  ringClassName = 'ring-black/15 dark:ring-white/25',
}: FlagIconProps) {
  const frame = `${className} rounded-[2.5px] ring-1 ${ringClassName} overflow-hidden`;

  switch (code) {
    case 'id':
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={frame}>
          <rect width="24" height="8" fill="#E11D2E" />
          <rect y="8" width="24" height="8" fill="#FFFFFF" />
        </svg>
      );

    case 'zh-CN':
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={frame}>
          <rect width="24" height="16" fill="#DE2910" />
          <polygon
            points="4.8,2.1 5.4,4.0 7.4,4.0 5.8,5.1 6.4,7.0 4.8,5.9 3.2,7.0 3.8,5.1 2.2,4.0 4.2,4.0"
            fill="#FFDE00"
          />
          <circle cx="9.2" cy="2.1" r="0.65" fill="#FFDE00" />
          <circle cx="10.6" cy="3.7" r="0.65" fill="#FFDE00" />
          <circle cx="10.6" cy="5.8" r="0.65" fill="#FFDE00" />
          <circle cx="9.2" cy="7.3" r="0.65" fill="#FFDE00" />
        </svg>
      );

    case 'ja':
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={frame}>
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="4.5" fill="#BC002D" />
        </svg>
      );

    case 'ko':
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={frame}>
          <rect width="24" height="16" fill="#FFFFFF" />
          <g transform="translate(12 8) rotate(-32)">
            <path d="M-4 0 A4 4 0 0 1 4 0 A2 2 0 0 1 0 0 A2 2 0 0 0 -4 0 Z" fill="#CD2E3A" />
            <path d="M4 0 A4 4 0 0 1 -4 0 A2 2 0 0 1 0 0 A2 2 0 0 0 4 0 Z" fill="#0047A0" />
          </g>
          <g stroke="#171412" strokeWidth="0.9" strokeLinecap="butt">
            <line x1="3.4" y1="3.8" x2="6.0" y2="2.0" />
            <line x1="4.1" y1="4.9" x2="6.7" y2="3.1" />
            <line x1="18.0" y1="2.0" x2="20.6" y2="3.8" />
            <line x1="17.3" y1="3.1" x2="19.9" y2="4.9" />
            <line x1="3.4" y1="12.2" x2="6.0" y2="14.0" />
            <line x1="4.1" y1="11.1" x2="6.7" y2="12.9" />
            <line x1="18.0" y1="14.0" x2="20.6" y2="12.2" />
            <line x1="17.3" y1="12.9" x2="19.9" y2="11.1" />
          </g>
        </svg>
      );

    case 'ru':
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={frame}>
          <rect width="24" height="5.34" fill="#FFFFFF" />
          <rect y="5.33" width="24" height="5.34" fill="#0039A6" />
          <rect y="10.66" width="24" height="5.34" fill="#D52B1E" />
        </svg>
      );

    case 'en':
    default:
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={frame}>
          <rect width="24" height="16" fill="#012169" />
          <path d="M0,0 L24,16 M24,0 L0,16" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M0,0 L24,16 M24,0 L0,16" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M12,0 V16 M0,8 H24" stroke="#FFFFFF" strokeWidth="4.8" />
          <path d="M12,0 V16 M0,8 H24" stroke="#C8102E" strokeWidth="2.8" />
        </svg>
      );
  }
}
