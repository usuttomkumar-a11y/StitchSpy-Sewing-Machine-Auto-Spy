import React from 'react';
import { BookOpen, Cloud, CloudOff, Cpu, Gauge, Layers, Languages } from 'lucide-react';
import { SyncMode } from '../context/DatabaseContext';
import { Language, TabId } from '../types/stitchspy';
import { TRANSLATIONS } from '../i18n/translations';

interface HeaderProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  language: Language;
  onToggleLanguage: () => void;
  syncMode?: SyncMode;
}

const TAB_ORDER: { id: TabId; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'timing', icon: Gauge },
  { id: 'errors', icon: Cpu },
  { id: 'catalog', icon: Layers },
  { id: 'learn', icon: BookOpen },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  language,
  onToggleLanguage,
  syncMode = 'local',
}) => {
  const t = TRANSLATIONS[language];
  const isLive = syncMode === 'live';

  return (
    <header className="glass-panel-strong sticky top-0 z-40 border-x-0 border-t-0">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 md:h-16 md:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('timing')}
          className="font-display text-xl font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-cyan-400 cursor-pointer"
        >
          {t.brand}
        </button>

        {/* Zone 2: Desktop Navigation Tabs */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 lg:gap-2"
        >
          {TAB_ORDER.map(({ id, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex min-h-[48px] items-center gap-2 border-b-2 px-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-cyan-400 text-cyan-300'
                    : 'border-transparent text-slate-300 hover:border-slate-600 hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.tabs[id].full}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Sync badge + Bangla / EN Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <span
            data-testid="sync-status-pill"
            data-sync-mode={syncMode}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap ${
              isLive
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : syncMode === 'cached'
                ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                : 'border-slate-700 bg-slate-900/80 text-slate-300'
            }`}
          >
            {isLive ? (
              <Cloud className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <CloudOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {isLive
                ? language === 'bn'
                  ? 'লাইভ সিঙ্কড'
                  : 'Live Synced'
                : syncMode === 'cached'
                ? language === 'bn'
                  ? 'ক্যাশড ডাটা'
                  : 'Cached Data'
                : language === 'bn'
                ? 'লোকাল প্রিভিউ'
                : 'Local Preview'}
            </span>
          </span>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={language === 'bn' ? 'Switch language to English' : 'ভাষা বাংলায় পরিবর্তন করুন'}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 text-sm font-semibold text-slate-100 transition-colors hover:border-cyan-500/70 hover:text-cyan-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Languages className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
            <span>{language === 'bn' ? 'EN' : 'বাংলা'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
