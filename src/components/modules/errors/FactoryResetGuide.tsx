import React from 'react';
import { RotateCcw } from 'lucide-react';
import { ErrorCodeEntry } from '../../../types/errors';
import { Language } from '../../../types/stitchspy';

interface FactoryResetGuideProps {
  entry: ErrorCodeEntry;
  language: Language;
}

export const FactoryResetGuide: React.FC<FactoryResetGuideProps> = ({ entry, language }) => {
  return (
    <section
      className="glass-panel rounded-2xl p-4 sm:p-5"
      aria-labelledby="factory-reset-heading"
    >
      <div className="mb-4 flex items-start gap-2.5">
        <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
        <div>
          <h3 id="factory-reset-heading" className="text-base font-semibold text-slate-100 sm:text-lg">
            {entry.resetSequenceTitle[language]}
          </h3>
          <p className="text-xs text-slate-400">
            {language === 'bn'
              ? 'ফ্যাক্টরি রিসেট / প্যারামিটার রিসেট বাটন সিকোয়েন্স'
              : 'Factory Reset / Parameter Reset button sequence'}
          </p>
        </div>
      </div>

      <ol className="space-y-3">
        {entry.resetSteps.map((step, idx) => (
          <li
            key={idx}
            className="flex items-start justify-between gap-3 rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5"
          >
            <div className="flex items-start gap-3">
              {step.keyCap ? (
                <kbd className="inline-flex min-h-[40px] min-w-[54px] shrink-0 items-center justify-center rounded-lg border border-cyan-500/50 bg-slate-950 px-2 font-mono text-xs font-bold text-cyan-300 shadow-inner">
                  {step.keyCap}
                </kbd>
              ) : (
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 font-mono text-xs font-bold text-slate-200">
                  {idx + 1}
                </span>
              )}
              <p className="pt-1 text-sm leading-relaxed text-slate-100">
                {step.action[language]}
              </p>
            </div>

            {step.displayAfter && (
              <span className="shrink-0 self-center rounded-md border border-amber-500/35 bg-[#120A07] px-2.5 py-1 font-mono text-xs font-bold text-amber-400">
                {step.displayAfter}
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
};
