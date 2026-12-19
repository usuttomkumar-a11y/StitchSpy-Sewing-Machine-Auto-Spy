import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Search, X } from 'lucide-react';
import { Language, MachineModel } from '../../../types/stitchspy';
import { searchMachines } from '../../../utils/timingMath';
import { TRANSLATIONS } from '../../../i18n/translations';

interface ModelSearchBarProps {
  machines: MachineModel[];
  selectedMachine: MachineModel;
  onSelectMachine: (machine: MachineModel) => void;
  onUnmatchedQuery?: (query: string) => void;
  language: Language;
}

export const ModelSearchBar: React.FC<ModelSearchBarProps> = ({
  machines,
  selectedMachine,
  onSelectMachine,
  onUnmatchedQuery,
  language,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastLoggedRef = useRef<string>('');
  const t = TRANSLATIONS[language].search;

  const filtered = useMemo(() => searchMachines(machines, query), [machines, query]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!onUnmatchedQuery || trimmed.length < 3 || filtered.length > 0) return;
    const normalized = trimmed.toUpperCase();
    if (lastLoggedRef.current === normalized) return;
    const timer = window.setTimeout(() => {
      lastLoggedRef.current = normalized;
      onUnmatchedQuery(trimmed);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [query, filtered.length, onUnmatchedQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChoose = (machine: MachineModel) => {
    onSelectMachine(machine);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.blur();
  };

  return (
    <section ref={containerRef} className="space-y-3" aria-label={t.label}>
      <div className="relative">
        <label htmlFor="machine-model-search" className="sr-only">
          {t.label}
        </label>
        <div className="glass-panel flex min-h-[56px] items-center gap-3 rounded-2xl px-4 transition-colors focus-within:border-cyan-500/70 focus-within:bg-slate-900/90">
          <Search className="h-5 w-5 shrink-0 text-cyan-400" aria-hidden="true" />
          <input
            ref={inputRef}
            id="machine-model-search"
            type="text"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setIsOpen(false);
                inputRef.current?.blur();
              } else if (e.key === 'Enter') {
                e.preventDefault();
                if (filtered.length > 0) {
                  handleChoose(filtered[0]);
                } else {
                  const trimmed = query.trim();
                  if (trimmed.length >= 2 && onUnmatchedQuery && lastLoggedRef.current !== trimmed.toUpperCase()) {
                    lastLoggedRef.current = trimmed.toUpperCase();
                    onUnmatchedQuery(trimmed);
                  }
                }
              }
            }}
            placeholder={t.placeholder}
            autoComplete="off"
            aria-expanded={isOpen}
            aria-controls="machine-search-suggestions"
            className="w-full min-h-[48px] bg-transparent text-base font-medium text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label={t.clear}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {isOpen && (
          <div
            id="machine-search-suggestions"
            role="listbox"
            aria-label={t.label}
            className="glass-panel-strong absolute left-0 right-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-2xl shadow-2xl"
          >
            <div className="border-b border-slate-800/80 px-4 py-2 text-xs text-slate-400">
              {t.resultsCount(filtered.length)}
            </div>
            {filtered.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-slate-400">{t.noResults}</p>
            ) : (
              <ul className="max-h-80 divide-y divide-slate-800/70 overflow-y-auto">
                {filtered.map((machine) => {
                  const isActive = machine.id === selectedMachine.id;
                  return (
                    <li key={machine.id} role="option" aria-selected={isActive}>
                      <button
                        type="button"
                        onClick={() => handleChoose(machine)}
                        className={`flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-cyan-500/12 text-cyan-200'
                            : 'text-slate-100 hover:bg-slate-800/80'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-display text-base font-bold tracking-wide text-slate-100">
                            {machine.fullName}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                            <span>{machine.typeLabel[language]}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{machine.needleSystem}</span>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Quick model selector buttons (48px thumb-friendly targets) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="hidden shrink-0 text-xs font-medium text-slate-400 sm:inline">
          {t.quickModels}
        </span>
        {machines.map((machine) => {
          const active = machine.id === selectedMachine.id;
          return (
            <button
              key={machine.id}
              type="button"
              onClick={() => handleChoose(machine)}
              aria-pressed={active}
              className={`inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-xl px-4 py-2 font-display text-sm font-semibold tracking-wide transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 cursor-pointer ${
                active
                  ? 'border border-cyan-400/70 bg-cyan-500/18 text-cyan-200'
                  : 'border border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600 hover:text-slate-100'
              }`}
            >
              {machine.brand} {machine.model}
            </button>
          );
        })}
      </div>
    </section>
  );
};
