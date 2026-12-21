import * as React from 'react';
import PhosphorCrt404 from '@/src/components/ui/phosphor-crt-404';
import type { SupportedLanguage } from '@/src/utils/portfolio';

export interface SignalLostCopy {
  eyebrow404: string;
  messages404: string[];
  eyebrowOffline: string;
  messagesOffline: string[];
  eyebrowError: string;
  messagesError: string[];
  homeLabel: string;
  retryLabel: string;
  hint: string;
  dismissLabel: string;
}

// Bitmap font supports uppercase ASCII cleanly
export function getSignalLostCopy(language: SupportedLanguage): SignalLostCopy {
  if (language === 'id') {
    return {
      eyebrow404: 'HALAMAN HILANG',
      messages404: [
        'SINYAL HILANG',
        'RUTE TIDAK DITEMUKAN',
        'GANTI CHANNEL LAIN',
        'KEMBALI KE BERANDA',
      ],
      eyebrowOffline: 'KONEKSI TERPUTUS',
      messagesOffline: [
        'SINYAL HILANG',
        'CEK KONEKSI INTERNET',
        'MENCOBA SAMBUNG ULANG',
        'KLIK UNTUK RECONNECT',
      ],
      eyebrowError: 'GANGGUAN SISTEM',
      messagesError: [
        'SIGNAL ERROR',
        'MODUL TERHENTI',
        'KLIK UNTUK MUAT ULANG',
        'KEMBALI KE BERANDA',
      ],
      homeLabel: 'KEMBALI',
      retryLabel: 'COBA LAGI',
      hint: 'Klik layar untuk ganti channel',
      dismissLabel: 'Tutup',
    };
  }

  return {
    eyebrow404: 'PAGE NOT FOUND',
    messages404: [
      'SIGNAL LOST',
      'ROUTE NOT FOUND',
      'TRY ANOTHER CHANNEL',
      'OR HEAD BACK HOME',
    ],
    eyebrowOffline: 'CONNECTION LOST',
    messagesOffline: [
      'SIGNAL LOST',
      'NO NETWORK DETECTED',
      'CHECK YOUR LINK',
      'CLICK TO RECONNECT',
    ],
    eyebrowError: 'SYSTEM FAULT',
    messagesError: [
      'SIGNAL ERROR',
      'MODULE INTERRUPTED',
      'RETRY CONNECTION',
      'OR HEAD BACK HOME',
    ],
    homeLabel: 'TAKE ME HOME',
    retryLabel: 'RECONNECT',
    hint: 'Click the screen to change the channel',
    dismissLabel: 'Dismiss',
  };
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class SignalLostErrorBoundary extends React.Component<
  { children: React.ReactNode; phosphor?: string },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <PhosphorCrt404
          code="ERROR"
          eyebrow="SYSTEM FAULT"
          messages={['SIGNAL ERROR', 'MODULE INTERRUPTED', 'RELOAD INTERFACE', 'RETURN TO BASE']}
          homeLabel="TAKE ME HOME"
          homeHref="/"
          phosphor={this.props.phosphor || '#3b82f6'}
          brand="ZAIN TELEMETRY"
          onHome={(e) => {
            e.preventDefault();
            this.setState({ hasError: false });
            if (typeof window !== 'undefined') {
              window.location.href = '/';
            }
          }}
        />
      );
    }
    return this.props.children;
  }
}
