import React from 'react';
import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  HotspotId,
  Language,
  MachineModel,
  TimingDeviationMode,
} from '../../../types/stitchspy';
import { TRANSLATIONS } from '../../../i18n/translations';

interface WrongTimingCardProps {
  machine: MachineModel;
  activeHotspot: HotspotId;
  deviationMode: TimingDeviationMode;
  onChangeDeviation: (mode: TimingDeviationMode) => void;
  language: Language;
}

const MODES: TimingDeviationMode[] = ['early', 'optimal', 'late'];

export const WrongTimingCard: React.FC<WrongTimingCardProps> = ({
  machine,
  activeHotspot,
  deviationMode,
  onChangeDeviation,
  language,
}) => {
  const hotspot = machine.hotspots[activeHotspot];
  const current = hotspot.wrongTiming[deviationMode];
  const t = TRANSLATIONS[language].wrongTiming;

  const btnLabels: Record<TimingDeviationMode, string> = {
    early: t.earlyBtn,
    optimal: t.optimalBtn,
    late: t.lateBtn,
  };

  const severityMeta = {
    optimal: {
      icon: CheckCircle2,
      text: t.statusOptimal,
      surface: 'border-cyan-500/40 bg-cyan-500/10',
      labelColor: 'text-cyan-300',
    },
    warning: {
      icon: AlertTriangle,
      text: t.statusWarning,
      surface: 'border-amber-500/45 bg-amber-500/10',
      labelColor: 'text-amber-300',
    },
    critical: {
      icon: AlertOctagon,
      text: t.statusCritical,
      surface: 'border-red-500/50 bg-red-500/12',
      labelColor: 'text-red-300',
    },
  }[current.severity];

  const StatusIcon = severityMeta.icon;

  return (
    <section
      className="glass-panel rounded-2xl p-4 sm:p-5"
      aria-labelledby="wrong-timing-heading"
    >
      <div className="mb-3">
        <h2
          id="wrong-timing-heading"
          className="text-base font-semibold text-slate-100 sm:text-lg"
        >
          {t.title}
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">{t.syncedNote}</p>
      </div>

      {/* Segmented ±0.5mm comparison buttons */}
      <div
        className="grid grid-cols-3 gap-2"
        role="group"
        aria-label={t.title}
      >
        {MODES.map((mode) => {
          const isActive = mode === deviationMode;
          const modeSev = hotspot.wrongTiming[mode].severity;
          const activeClass =
            modeSev === 'critical'
              ? 'border-red-400 bg-red-500/20 text-red-100'
              : modeSev === 'warning'
              ? 'border-amber-400 bg-amber-500/20 text-amber-100'
              : 'border-cyan-400 bg-cyan-500/20 text-cyan-100';

          const mmTag = mode === 'early' ? '-0.5 mm' : mode === 'late' ? '+0.5 mm' : '0.0 mm';
          const shortCaption =
            language === 'bn'
              ? mode === 'early'
                ? { bn: 'আগে', en: 'Early' }
                : mode === 'late'
                ? { bn: 'দেরিতে', en: 'Late' }
                : { bn: 'সঠিক', en: 'Optimal' }
              : mode === 'early'
              ? { bn: 'Early', en: '' }
              : mode === 'late'
              ? { bn: 'Late', en: '' }
              : { bn: 'Optimal', en: '' };

          return (
            <button
              key={mode}
              type="button"
              onClick={() => onChangeDeviation(mode)}
              aria-pressed={isActive}
              aria-label={btnLabels[mode]}
              className={`flex min-h-[54px] flex-col items-center justify-center rounded-xl border px-1.5 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-cyan-400 cursor-pointer ${
                isActive
                  ? activeClass
                  : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600 hover:text-slate-100'
              }`}
            >
              <span className="font-mono text-xs font-bold tabular-nums sm:text-sm">
                {mmTag}
              </span>
              <span className="mt-0.5 text-[11px] font-medium leading-tight whitespace-nowrap">
                {shortCaption.bn}
                {shortCaption.en && (
                  <span className="hidden sm:inline"> ({shortCaption.en})</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Comparison Result Details */}
      <div className={`mt-4 rounded-xl border p-4 ${severityMeta.surface}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className={`inline-flex items-center gap-2 text-xs font-bold ${severityMeta.labelColor}`}>
            <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{severityMeta.text}</span>
          </div>
          <span className="font-mono text-sm font-bold tabular-nums text-slate-100">
            {current.deviationMm}
          </span>
        </div>

        <h3 className="mt-2 text-base font-bold text-slate-100">
          {current.headline[language]}
        </h3>

        <div className="mt-3 space-y-3 text-sm">
          <div>
            <div className="text-xs font-medium text-slate-400">{t.symptomsLabel}</div>
            <ul className="mt-1 space-y-1 text-slate-200">
              {current.symptoms.map((sym, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span aria-hidden="true" className={severityMeta.labelColor}>•</span>
                  <span>{sym[language]}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-700/50 pt-2.5">
            <div className="text-xs font-medium text-slate-400">{t.causeLabel}</div>
            <p className="mt-0.5 leading-relaxed text-slate-200">
              {current.mechanicalCause[language]}
            </p>
          </div>

          <div className="border-t border-slate-700/50 pt-2.5">
            <div className="text-xs font-medium text-slate-400">{t.fixLabel}</div>
            <p className="mt-0.5 font-medium leading-relaxed text-slate-100">
              {current.quickFix[language]}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
