import React from 'react';
import { BookOpen, Cpu, Gauge, Layers } from 'lucide-react';
import { Language, TabId } from '../types/stitchspy';
import { TRANSLATIONS } from '../i18n/translations';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  language: Language;
}

const ITEMS: { id: TabId; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'timing', icon: Gauge },
  { id: 'errors', icon: Cpu },
  { id: 'catalog', icon: Layers },
  { id: 'learn', icon: BookOpen },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab, language }) => {
  const t = TRANSLATIONS[language];

  return (
    <nav
      aria-label="Mobile navigation"
      className="glass-panel-strong pb-safe fixed bottom-0 left-0 right-0 z-40 border-x-0 border-b-0 md:hidden"
    >
      <div className="grid h-16 grid-cols-4 items-center">
        {ITEMS.map(({ id, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[56px] w-full flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
                isActive ? 'text-cyan-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon
                className={`h-5 w-5 shrink-0 ${isActive ? 'text-cyan-300' : ''}`}
                aria-hidden="true"
              />
              <span className="max-w-full truncate py-0.5 text-[11px] font-semibold leading-snug">
                {t.tabs[id].short}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
