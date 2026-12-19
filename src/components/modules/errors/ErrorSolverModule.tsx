import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertOctagon, AlertTriangle, Lock, ShieldCheck } from 'lucide-react';
import { useDatabase } from '../../../context/DatabaseContext';
import { ControlBoxBrandId, ErrorCodeEntry } from '../../../types/errors';
import { Language } from '../../../types/stitchspy';
import { filterErrorCodesByBrand, findErrorCodeMatch } from '../../../utils/errorSolver';
import { SevenSegmentInput } from './SevenSegmentInput';
import { SafetyLockModal } from './SafetyLockModal';
import { PcbRepairVisualizer } from './PcbRepairVisualizer';
import { FactoryResetGuide } from './FactoryResetGuide';
import { VerificationBadge } from '../../VerificationBadge';
import { apiClient } from '../../../lib/api';

interface ErrorSolverModuleProps {
  language: Language;
}

export function ErrorSolverModule({ language }: ErrorSolverModuleProps) {
  const { brands, errorCodes, cloudAvailable, logMissingDemand, trackErrorUnlock } = useDatabase();
  const [selectedBrandId, setSelectedBrandId] = useState<ControlBoxBrandId>('ho-hsing');
  const [codeInput, setCodeInput] = useState<string>('E-07');
  const [unlockedKey, setUnlockedKey] = useState<string | null>(null);
  const [showSafetyModal, setShowSafetyModal] = useState<boolean>(false);
  const lastLoggedRef = useRef<string>('');

  const selectedBrand =
    brands.find((b) => b.id === selectedBrandId) ?? brands[0];
  const activeBrandId = selectedBrand ? selectedBrand.id : selectedBrandId;

  const brandCodes = useMemo(
    () => filterErrorCodesByBrand(errorCodes, activeBrandId),
    [errorCodes, activeBrandId]
  );

  const exactMatch = useMemo(
    () => findErrorCodeMatch(errorCodes, activeBrandId, codeInput),
    [errorCodes, activeBrandId, codeInput]
  );

  const matchedError = exactMatch ?? brandCodes[0] ?? null;

  useEffect(() => {
    const trimmed = codeInput.trim();
    if (trimmed.length < 3 || exactMatch !== null) return;
    const key = `${activeBrandId}:${trimmed.toUpperCase()}`;
    if (lastLoggedRef.current === key) return;
    const timer = window.setTimeout(() => {
      lastLoggedRef.current = key;
      logMissingDemand(`${selectedBrand?.name ?? activeBrandId} ${trimmed}`, 'errors');
      if (cloudAvailable) {
        apiClient.lookupErrorCode(activeBrandId, trimmed).catch(() => {});
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [codeInput, exactMatch, activeBrandId, selectedBrand, cloudAvailable, logMissingDemand]);

  const isUnlocked = Boolean(matchedError && unlockedKey === matchedError.id);

  const handleSelectBrand = (brandId: ControlBoxBrandId) => {
    setSelectedBrandId(brandId);
    const first = filterErrorCodesByBrand(errorCodes, brandId)[0];
    setCodeInput(first ? first.code : '');
    setUnlockedKey(null);
  };

  const handleSelectEntry = (entry: ErrorCodeEntry) => {
    setSelectedBrandId(entry.brandId);
    setCodeInput(entry.code);
    if (unlockedKey !== entry.id) {
      setShowSafetyModal(true);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800/80 pb-4">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
          {language === 'bn'
            ? 'বোর্ড এরর সলভার (Control Board Error Solver)'
            : 'Control Board Error Solver'}
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          {language === 'bn'
            ? 'ব্র্যান্ড নির্বাচন করুন, ৭-সেগমেন্ট এরর কোড লিখুন এবং নিরাপত্তা চেকলিস্ট পূরণ করে বোর্ড রিপেয়ার গাইড খুলুন।'
            : 'Select control box brand, enter the 7-segment LED code, and complete the safety check to unlock PCB repair guidance.'}
        </p>
      </div>

      {/* 1. Brand & Model Selector (48px grease-proof touch targets) */}
      <section aria-label={language === 'bn' ? 'ব্র্যান্ড নির্বাচন' : 'Control box brands'}>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {brands.map((brand) => {
            const active = brand.id === activeBrandId;
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => handleSelectBrand(brand.id)}
                aria-pressed={active}
                className={`flex min-h-[54px] shrink-0 flex-col items-start justify-center rounded-xl border px-4 py-2 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-cyan-400/80 bg-cyan-500/18 text-cyan-100'
                    : 'border-slate-800 bg-slate-900/65 text-slate-300 hover:border-slate-600 hover:text-slate-100'
                }`}
              >
                <span className="font-display text-sm font-bold whitespace-nowrap">
                  {brand.name}
                </span>
                <span className="text-[11px] text-slate-400 whitespace-nowrap">
                  {brand.modelLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. 7-Segment LED Input */}
      <SevenSegmentInput
        brand={selectedBrand}
        value={codeInput}
        onChange={(next) => {
          setCodeInput(next);
          if (unlockedKey) setUnlockedKey(null);
        }}
        brandCodes={brandCodes}
        matchedError={matchedError}
        onSelectEntry={handleSelectEntry}
        language={language}
      />

      {/* 3. Mandatory Safety Gate OR Unlocked Repair Solution */}
      {matchedError && !isUnlocked && (
        <section className="glass-panel rounded-2xl border border-amber-500/40 p-5 sm:p-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/50 bg-amber-500/15 text-amber-300">
                <Lock className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <div className="font-mono text-xs font-bold text-amber-300">
                  {selectedBrand.name} · {matchedError.code} — {matchedError.title[language]}
                </div>
                <h2 className="mt-1 text-lg font-bold text-slate-100">
                  {language === 'bn'
                    ? 'বোর্ড রিপেয়ার অ্যানিমেশন ও টেস্ট গাইড লক করা আছে'
                    : 'Board repair animation & probe guide locked'}
                </h2>
                <p className="mt-1 max-w-xl text-sm text-slate-300">
                  {language === 'bn'
                    ? 'উচ্চ ভোল্টেজ ক্যাপাসিটর থেকে নিরাপদ থাকতে সমাধান দেখার আগে ৫ সেকেন্ডের নিরাপত্তা চেকলিস্ট পূরণ করা বাধ্যতামূলক।'
                    : 'To protect against high-voltage capacitor shock, complete the mandatory 5-second safety checklist before unlocking internal repair steps.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSafetyModal(true)}
              className="inline-flex min-h-[52px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-300 cursor-pointer sm:w-auto"
            >
              <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                {language === 'bn'
                  ? 'নিরাপত্তা যাচাই করে সমাধান খুলুন'
                  : 'Verify Safety & Unlock Guide'}
              </span>
            </button>
          </div>
        </section>
      )}

      {matchedError && isUnlocked && (
        <div className="space-y-5">
          {/* Root cause summary card (1 clear sentence) */}
          <section
            className={`rounded-2xl border p-4 sm:p-5 ${
              matchedError.severity === 'critical'
                ? 'border-red-500/45 bg-red-500/10'
                : 'border-amber-500/45 bg-amber-500/10'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {matchedError.severity === 'critical' ? (
                  <AlertOctagon className="h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
                )}
                <span className="font-mono text-sm font-bold text-slate-100">
                  {matchedError.code} · {matchedError.title[language]}
                </span>
                <VerificationBadge status={matchedError.verificationStatus} language={language} />
              </div>

              <button
                type="button"
                onClick={() => setUnlockedKey(null)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 text-xs font-semibold text-slate-300 hover:text-slate-100 cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{language === 'bn' ? 'পুনরায় লক করুন' : 'Re-lock'}</span>
              </button>
            </div>

            <p className="mt-2.5 text-base font-medium leading-relaxed text-slate-100">
              <span className="mr-2 text-xs font-semibold text-cyan-300">
                {language === 'bn' ? 'মূল কারণ:' : 'Root cause:'}
              </span>{' '}
              {language === 'bn' ? matchedError.rootCauseBn : matchedError.rootCauseEn}
            </p>
          </section>

          {/* Desktop 2-col layout for PCB animation & Factory Reset */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <PcbRepairVisualizer entry={matchedError} language={language} />
            </div>
            <div className="lg:col-span-5">
              <FactoryResetGuide entry={matchedError} language={language} />
            </div>
          </div>
        </div>
      )}

      {/* Mandatory 5-Second Safety Modal */}
      {matchedError && (
        <SafetyLockModal
          open={showSafetyModal}
          errorCode={matchedError.code}
          brandName={selectedBrand.name}
          language={language}
          onUnlock={() => {
            setUnlockedKey(matchedError.id);
            trackErrorUnlock(matchedError.id);
            setShowSafetyModal(false);
          }}
          onClose={() => setShowSafetyModal(false)}
        />
      )}
    </div>
  );
}
