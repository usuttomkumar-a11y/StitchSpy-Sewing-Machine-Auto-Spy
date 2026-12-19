import React from 'react';
import { Delete, Search } from 'lucide-react';
import { ControlBoxBrand, ErrorCodeEntry } from '../../../types/errors';
import { Language } from '../../../types/stitchspy';

interface SevenSegmentInputProps {
  brand: ControlBoxBrand;
  value: string;
  onChange: (next: string) => void;
  brandCodes: ErrorCodeEntry[];
  matchedError: ErrorCodeEntry | null;
  onSelectEntry: (entry: ErrorCodeEntry) => void;
  language: Language;
}

export const SevenSegmentInput: React.FC<SevenSegmentInputProps> = ({
  brand,
  value,
  onChange,
  brandCodes,
  matchedError,
  onSelectEntry,
  language,
}) => {
  const displayText = value.trim() ? value.toUpperCase() : matchedError?.code ?? '---';
  const isCritical = matchedError?.severity === 'critical';

  return (
    <section
      className="glass-panel rounded-2xl p-4 sm:p-5"
      aria-labelledby="led-error-input-heading"
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 id="led-error-input-heading" className="text-base font-semibold text-slate-100 sm:text-lg">
            {language === 'bn'
              ? '৭-সেগমেন্ট LED এরর কোড ইনপুট'
              : '7-Segment LED Error Code Input'}
          </h2>
          <p className="text-xs text-slate-400">
            {brand.name} · {brand.modelLabel}
          </p>
        </div>
        <span className="font-mono text-xs text-amber-300">
          {language === 'bn'
            ? `${brandCodes.length}টি কোড প্রস্তুত`
            : `${brandCodes.length} codes indexed`}
        </span>
      </div>

      {/* Physical 7-segment LED readout enclosure */}
      <div className="rounded-2xl border border-slate-700/80 bg-[#05070C] p-4 shadow-[inset_0_2px_20px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Glowing LED display bezel */}
          <div className="relative flex min-h-[76px] flex-1 items-center justify-between overflow-hidden rounded-xl border border-slate-800 bg-[#0A0506] px-4 py-3">
            {/* Editable LED input */}
            <label htmlFor="error-code-led-input" className="sr-only">
              {language === 'bn' ? 'এরর কোড লিখুন' : 'Enter error code'}
            </label>
            <input
              id="error-code-led-input"
              type="text"
              value={value}
              maxLength={8}
              onChange={(e) => onChange(e.target.value.toUpperCase())}
              placeholder={matchedError?.code ?? 'E-07'}
              autoComplete="off"
              className={`h-full w-full bg-transparent font-mono text-4xl font-bold uppercase tracking-[0.16em] focus:outline-none sm:text-5xl ${
                isCritical
                  ? 'text-red-400 placeholder:text-red-400/65 [text-shadow:0_0_16px_rgba(248,113,113,0.72)]'
                  : 'text-amber-400 placeholder:text-amber-400/65 [text-shadow:0_0_16px_rgba(251,191,36,0.68)]'
              }`}
            />
            <span className="pointer-events-none relative z-10 hidden font-mono text-[10px] font-semibold text-slate-500 sm:block">
              LED
            </span>
          </div>

          <div className="flex items-center gap-2">
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                aria-label={language === 'bn' ? 'কোড মুছুন' : 'Clear code'}
                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-3 text-slate-300 transition-colors hover:border-slate-500 hover:text-slate-100 cursor-pointer"
              >
                <Delete className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
            <div className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 text-xs font-medium text-slate-300">
              <Search className="h-4 w-4 text-cyan-400" aria-hidden="true" />
              <span className="font-mono font-bold text-slate-100">{displayText}</span>
            </div>
          </div>
        </div>

        {/* Status feedback row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 text-xs">
          {matchedError ? (
            <span className={isCritical ? 'font-semibold text-red-300' : 'font-semibold text-amber-300'}>
              {matchedError.code} — {matchedError.title[language]}
            </span>
          ) : (
            <span className="text-slate-400">
              {language === 'bn'
                ? 'এই কোড পাওয়া যায়নি। নিচের তালিকা থেকে নির্বাচন করুন।'
                : 'Code not matched. Pick a code below.'}
            </span>
          )}
          {matchedError && matchedError.brandId !== brand.id && (
            <span className="text-cyan-300">
              {language === 'bn' ? 'অন্য ব্র্যান্ডে মিল পাওয়া গেছে' : 'Matched in another brand'}
            </span>
          )}
        </div>
      </div>

      {/* Quick-pick error code buttons (48px factory-floor touch targets) */}
      <div className="mt-4">
        <div className="mb-2 text-xs font-medium text-slate-400">
          {language === 'bn'
            ? `${brand.shortName} জনপ্রিয় এরর কোড:`
            : `${brand.shortName} common error codes:`}
        </div>
        <div className="flex flex-wrap gap-2">
          {brandCodes.map((entry) => {
            const active = matchedError?.id === entry.id;
            const crit = entry.severity === 'critical';
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelectEntry(entry)}
                aria-pressed={active}
                className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-sm font-bold transition-colors cursor-pointer ${
                  active
                    ? crit
                      ? 'border-red-400 bg-red-500/20 text-red-100'
                      : 'border-amber-400 bg-amber-500/20 text-amber-100'
                    : 'border-slate-800 bg-slate-900/70 text-slate-200 hover:border-cyan-500/50 hover:text-cyan-200'
                }`}
              >
                <span>{entry.code}</span>
                <span className="font-sans text-xs font-medium opacity-80">
                  {entry.title[language].split('/')[0].trim()}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
