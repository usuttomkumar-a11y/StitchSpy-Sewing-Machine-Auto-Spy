import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, Lock, ShieldCheck, X } from 'lucide-react';
import { Language } from '../../../types/stitchspy';
import { isSafetyUnlockReady } from '../../../utils/errorSolver';

interface SafetyLockModalProps {
  open: boolean;
  errorCode: string;
  brandName: string;
  language: Language;
  onUnlock: () => void;
  onClose: () => void;
}

const SAFETY_ITEMS = [
  {
    bn: 'মেইন পাওয়ার সুইচ অফ করুন',
    en: 'Turn off main power switch',
  },
  {
    bn: 'পাওয়ার প্লাগ খুলে ফেলুন',
    en: 'Unplug power cable from socket',
  },
  {
    bn: 'ক্যাপাসিটর ডিসচার্জের জন্য ২ মিনিট অপেক্ষা করুন',
    en: 'Wait 2 minutes for capacitor discharge',
  },
];

export const SafetyLockModal: React.FC<SafetyLockModalProps> = ({
  open,
  errorCode,
  brandName,
  language,
  onUnlock,
  onClose,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [checks, setChecks] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setSecondsLeft(5);
    setChecks([false, false, false]);

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [open, errorCode, brandName]);

  // Focus trap + block Escape key so mandatory 5-second safety lock cannot be bypassed via keyboard
  useEffect(() => {
    if (!open) return;
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (event.shiftKey) {
          if (!active || active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      prevFocusRef.current?.focus();
    };
  }, [open]);

  if (!open) return null;

  const canUnlock = isSafetyUnlockReady(secondsLeft, checks);
  const progressPct = ((5 - secondsLeft) / 5) * 100;

  const toggleCheck = (index: 0 | 1 | 2) => {
    setChecks((prev) => {
      const next: [boolean, boolean, boolean] = [...prev];
      next[index] = !next[index];
      return next;
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="safety-lock-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="glass-panel-strong w-full max-w-lg rounded-2xl border border-amber-500/45 p-5 shadow-2xl outline-none sm:p-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/50 bg-amber-500/15 text-amber-300">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-amber-300">
                {brandName} · {errorCode}
              </p>
              <h2 id="safety-lock-title" className="mt-0.5 text-lg font-bold text-slate-100 sm:text-xl">
                {language === 'bn'
                  ? 'নিরাপত্তা লক — বোর্ড খোলার আগে নিশ্চিত করুন'
                  : 'Safety Lock — Verify Before Opening Board'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'bn' ? 'বন্ধ করুন' : 'Close'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* 5-second countdown bar */}
        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className={secondsLeft > 0 ? 'text-amber-300' : 'text-cyan-300'}>
              {secondsLeft > 0
                ? language === 'bn'
                  ? `বাধ্যতামূলক নিরাপত্তা কাউন্টডাউন: ${secondsLeft} সেকেন্ড বাকি`
                  : `Mandatory safety countdown: ${secondsLeft}s remaining`
                : language === 'bn'
                ? 'কাউন্টডাউন সম্পন্ন — সব চেকবক্সে টিক দিন'
                : 'Countdown complete — confirm all checks below'}
            </span>
            <span className="font-mono text-lg font-bold tabular-nums text-amber-300" data-testid="safety-countdown">
              {secondsLeft}s
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-[width] duration-700 ease-linear ${
                secondsLeft > 0 ? 'bg-amber-400' : 'bg-cyan-400'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* 3 mandatory grease-proof checklist items */}
        <div className="mt-4 space-y-2.5">
          {SAFETY_ITEMS.map((item, idx) => {
            const checked = checks[idx as 0 | 1 | 2];
            return (
              <label
                key={idx}
                className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                  checked
                    ? 'border-cyan-400/70 bg-cyan-500/12 text-cyan-100'
                    : 'border-slate-800 bg-slate-900/65 text-slate-200 hover:border-slate-600'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleCheck(idx as 0 | 1 | 2)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
                    checked
                      ? 'border-cyan-400 bg-cyan-400 text-slate-950'
                      : 'border-slate-500 bg-slate-950'
                  }`}
                >
                  {checked && <Check className="h-4 w-4 stroke-[3]" />}
                </span>
                <span className="text-sm font-medium leading-snug">
                  <span className="mr-1.5 font-mono text-xs text-slate-400">{idx + 1})</span>
                  {item.bn}
                  <span className="block text-xs font-normal text-slate-400">{item.en}</span>
                </span>
              </label>
            );
          })}
        </div>

        {/* Unlock action */}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            disabled={!canUnlock}
            onClick={onUnlock}
            className={`inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
              canUnlock
                ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400 cursor-pointer'
                : 'border border-slate-700 bg-slate-800/80 text-slate-500 cursor-not-allowed'
            }`}
          >
            {canUnlock ? (
              <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {language === 'bn'
                ? 'আমি নিরাপদ, সমাধান দেখান'
                : 'I am safe, show solution'}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            {language === 'bn' ? 'বাতিল' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};
