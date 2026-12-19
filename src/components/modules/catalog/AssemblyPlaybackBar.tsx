import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Turtle,
  ZoomIn,
} from 'lucide-react';
import { AssemblyMode } from '../../../types/catalog';
import { Language } from '../../../types/stitchspy';

interface AssemblyPlaybackBarProps {
  mode: AssemblyMode;
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  slowMo: boolean;
  zoom: number;
  explodedOverview: boolean;
  language: Language;
  onTogglePlay: () => void;
  onToggleSlowMo: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onReset: () => void;
  onCycleZoom: () => void;
  onToggleExploded: () => void;
}

export function AssemblyPlaybackBar({
  mode,
  stepIndex,
  totalSteps,
  isPlaying,
  slowMo,
  zoom,
  explodedOverview,
  language,
  onTogglePlay,
  onToggleSlowMo,
  onPrevStep,
  onNextStep,
  onReset,
  onCycleZoom,
  onToggleExploded,
}: AssemblyPlaybackBarProps) {
  const stepLabel =
    language === 'bn'
      ? `ধাপ ${stepIndex + 1} / ${totalSteps}`
      : `Step ${stepIndex + 1} of ${totalSteps}`;

  return (
    <div className="glass-panel rounded-2xl p-3.5 sm:p-4">
      {/* Progress bar + Step counter */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              mode === 'disassemble' ? 'bg-amber-400' : 'bg-cyan-400'
            }`}
            aria-hidden="true"
          />
          <span
            className="font-mono text-sm font-bold tabular-nums text-slate-100"
            data-testid="catalog-step-counter"
          >
            {stepLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleExploded}
          aria-pressed={explodedOverview}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${
            explodedOverview
              ? 'border-cyan-400/80 bg-cyan-500/20 text-cyan-100'
              : 'border-slate-700 bg-slate-900/75 text-slate-300 hover:border-slate-500'
          }`}
        >
          <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{language === 'bn' ? 'সব পার্টস ছড়ান' : 'Explode All'}</span>
        </button>
      </div>

      {/* Linear step track */}
      <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
        <div
          className={`h-full transition-[width] duration-300 ${
            mode === 'disassemble' ? 'bg-amber-400' : 'bg-cyan-400'
          }`}
          style={{ width: `${((stepIndex + 1) / Math.max(1, totalSteps)) * 100}%` }}
        />
      </div>

      {/* Factory-floor 48px touch controls */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        <button
          type="button"
          onClick={onPrevStep}
          disabled={stepIndex <= 0}
          aria-label={language === 'bn' ? 'আগের ধাপ' : 'Previous step'}
          className="inline-flex min-h-[48px] items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900/80 px-2 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{language === 'bn' ? 'আগের' : 'Prev'}</span>
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-pressed={isPlaying}
          className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold transition-colors cursor-pointer ${
            mode === 'disassemble'
              ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
              : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{language === 'bn' ? 'থামান' : 'Pause'}</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{language === 'bn' ? 'চালান' : 'Play'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onNextStep}
          disabled={stepIndex >= totalSteps - 1}
          aria-label={language === 'bn' ? 'পরের ধাপ' : 'Next step'}
          className="inline-flex min-h-[48px] items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900/80 px-2 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <span>{language === 'bn' ? 'পরের' : 'Next'}</span>
          <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleSlowMo}
          aria-pressed={slowMo}
          className={`inline-flex min-h-[48px] items-center justify-center gap-1 rounded-xl border px-2 text-xs font-semibold transition-colors cursor-pointer ${
            slowMo
              ? 'border-amber-400/80 bg-amber-500/20 text-amber-100'
              : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-500'
          }`}
        >
          <Turtle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>0.5x</span>
        </button>

        <button
          type="button"
          onClick={onCycleZoom}
          className="inline-flex min-h-[48px] items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900/80 px-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-500/60 cursor-pointer"
        >
          <ZoomIn className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
          <span className="font-mono">{zoom}×</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[48px] items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900/80 px-2 text-xs font-semibold text-slate-300 transition-colors hover:border-slate-500 hover:text-slate-100 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{language === 'bn' ? 'রিসেট' : 'Reset'}</span>
        </button>
      </div>
    </div>
  );
}
