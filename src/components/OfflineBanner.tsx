import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import { Language } from '../types/stitchspy';
import { TRANSLATIONS } from '../i18n/translations';

interface OfflineBannerProps {
  language: Language;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({ language }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 right-4 z-50 mx-auto flex max-w-md items-center gap-3 rounded-xl border border-amber-400/40 bg-amber-500/95 px-4 py-3 text-sm font-semibold text-slate-950 shadow-xl md:bottom-5 md:left-auto md:right-5"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{TRANSLATIONS[language].pwa.offlineBanner}</span>
    </div>
  );
};
