import React from 'react';
import { Gauge, RotateCw, Wrench } from 'lucide-react';
import { HotspotId, Language, MachineModel } from '../../../types/stitchspy';
import { TRANSLATIONS } from '../../../i18n/translations';
import { VerificationBadge } from '../../VerificationBadge';

interface MeasurementCardProps {
  machine: MachineModel;
  activeHotspot: HotspotId;
  language: Language;
}

export const MeasurementCard: React.FC<MeasurementCardProps> = ({
  machine,
  activeHotspot,
  language,
}) => {
  const hotspot = machine.hotspots[activeHotspot];
  const t = TRANSLATIONS[language].measurement;

  return (
    <section
      className="glass-panel rounded-2xl p-4 sm:p-5"
      aria-labelledby="measurement-card-heading"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-cyan-300">
            {machine.fullName} · {hotspot.code}
          </p>
          <h2
            id="measurement-card-heading"
            className="mt-1 text-lg font-bold text-slate-100 sm:text-xl"
          >
            {hotspot.label[language]}
          </h2>
          <p className="mt-0.5 text-sm text-slate-400">
            {hotspot.measurementName[language]}
          </p>
        </div>
        <VerificationBadge status={machine.verificationStatus} language={language} />
      </div>

      {/* Primary millimeter readout — big, factory-floor legible */}
      <div className="mt-4 grid grid-cols-2 gap-3 border-y border-slate-800/80 py-4">
        <div className="min-w-0">
          <div className="text-xs text-slate-400">{t.exactSpec}</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-cyan-300 whitespace-nowrap sm:text-3xl">
            {hotspot.primaryMeasurement}
          </div>
        </div>
        <div className="min-w-0 border-l border-slate-800/80 pl-3">
          <div className="text-xs text-slate-400">{t.tolerance}</div>
          <div className="mt-1 font-mono text-lg font-bold tabular-nums text-amber-300 whitespace-nowrap sm:text-2xl">
            {hotspot.tolerance}
          </div>
        </div>
      </div>

      {/* Secondary spec row */}
      <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div className="flex items-start gap-2.5">
          <Gauge className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <div>
            <div className="text-xs text-slate-400">{t.feelerGauge}</div>
            <div className="font-mono font-semibold text-slate-100">
              {hotspot.feelerGauge}
            </div>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
          <div>
            <div className="text-xs text-slate-400">
              {hotspot.secondaryMeasurement.label[language]}
            </div>
            <div className="font-mono font-semibold tabular-nums text-slate-100">
              {hotspot.secondaryMeasurement.value}
            </div>
          </div>
        </div>
      </div>

      {/* Screw adjustment guide */}
      <div className="mt-4 space-y-2 border-t border-slate-800/80 pt-4 text-sm">
        <div className="flex items-start gap-2.5">
          <RotateCw className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-400">{t.screwGuide}</div>
            <p className="font-medium text-slate-100">{hotspot.screwLocation[language]}</p>
            <p className="text-xs text-amber-300">{hotspot.screwDirection[language]}</p>
          </div>
        </div>
      </div>

      {/* Step-by-step procedure */}
      <div className="mt-4 border-t border-slate-800/80 pt-4">
        <h3 className="text-xs font-semibold text-slate-400">{t.procedure}</h3>
        <ol className="mt-2.5 space-y-2.5">
          {hotspot.steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-slate-200">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-800 font-mono text-xs font-bold text-cyan-300">
                {idx + 1}
              </span>
              <span>{step[language]}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
