import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Turtle,
  ZoomIn,
} from 'lucide-react';
import {
  HotspotId,
  Language,
  MachineModel,
  TimingDeviationMode,
} from '../../../types/stitchspy';
import { computeSimulationState, formatAngle } from '../../../utils/timingMath';
import { TRANSLATIONS } from '../../../i18n/translations';
import { MediaAnimationStage } from '../../MediaAnimationStage';

interface TimingSimulationPlayerProps {
  machine: MachineModel;
  activeHotspot: HotspotId;
  deviationMode: TimingDeviationMode;
  language: Language;
}

const ZOOM_LEVELS = [1, 1.4, 1.85] as const;

export const TimingSimulationPlayer: React.FC<TimingSimulationPlayerProps> = ({
  machine,
  activeHotspot,
  deviationMode,
  language,
}) => {
  const hotspot = machine.hotspots[activeHotspot];
  const t = TRANSLATIONS[language].simulation;
  const [angleDeg, setAngleDeg] = useState<number>(hotspot.optimalAngleDeg);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isSlowMo, setIsSlowMo] = useState<boolean>(false);
  const [zoomIdx, setZoomIdx] = useState<number>(0);

  const lastTimeRef = useRef<number | null>(null);
  const angleRef = useRef<number>(angleDeg);
  angleRef.current = angleDeg;

  // Jump cleanly to the optimal angle window when switching part or machine
  useEffect(() => {
    setAngleDeg(hotspot.optimalAngleDeg);
    angleRef.current = hotspot.optimalAngleDeg;
  }, [machine.id, activeHotspot, hotspot.optimalAngleDeg]);

  // Smooth requestAnimationFrame crank rotation loop
  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    let frameId = 0;
    let lastEmit = 0;
    const degPerSecond = isSlowMo ? 34 : 78;

    const tick = (now: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;
      const next = (angleRef.current + dt * degPerSecond) % 360;
      angleRef.current = next;
      if (now - lastEmit >= 33) {
        lastEmit = now;
        setAngleDeg(next);
      }
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying, isSlowMo]);

  const kin = computeSimulationState(
    angleDeg,
    hotspot.timingWindowDeg,
    machine.category,
    deviationMode,
    activeHotspot
  );

  const zoomScale = ZOOM_LEVELS[zoomIdx];
  const isOverlock = machine.category === 'overlock';
  const severity = hotspot.wrongTiming[deviationMode].severity;

  // Focus camera center slightly toward active mechanism when zoomed
  const originMap: Record<HotspotId, string> = {
    'needle-bar': '50% 42%',
    'hook-looper': '50% 68%',
    'feed-dog': '56% 62%',
    'take-up': '44% 26%',
  };

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-5">
      {/* Header row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-100 sm:text-lg">
            {t.title}
          </h2>
          <p className="text-xs text-slate-400">
            {hotspot.label[language]} ·{' '}
            <span className="font-mono tabular-nums text-cyan-300">
              {formatAngle(kin.angleDeg)}
            </span>{' '}
            · {t.phases[kin.phase]}
          </p>
        </div>

        {/* Status badge (always text + icon, never hue-only) */}
        <div
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
            severity === 'critical'
              ? 'border-red-500/50 bg-red-500/15 text-red-200'
              : severity === 'warning'
              ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
              : kin.inTimingWindow
              ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
              : 'border-slate-700 bg-slate-900/70 text-slate-300'
          }`}
        >
          {severity === 'critical' || severity === 'warning' ? (
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span className="font-mono tabular-nums">
            {t.needleToHookGap}: {kin.liveGapMm.toFixed(2)} mm
          </span>
        </div>
      </div>

      {/* Animated Cutaway Stage */}
      <div className="blueprint-grid relative w-full overflow-hidden rounded-xl border border-slate-800 bg-[#070B12] aspect-[16/10]">
        <MediaAnimationStage
          animationUrl={hotspot.animationUrl ?? machine.animationUrl}
          alt={`${machine.fullName} ${hotspot.label.en} live animation`}
        >
        <svg
          viewBox="0 0 560 350"
          className="h-full w-full transition-transform duration-300 ease-out"
          style={{
            transform: `scale(${zoomScale})`,
            transformOrigin: originMap[activeHotspot],
          }}
          role="img"
          aria-label={`${machine.fullName} ${hotspot.label.en} live animation`}
          data-testid="timing-simulation-svg"
          data-angle={Math.round(kin.angleDeg)}
          data-deviation={deviationMode}
        >
          <defs>
            <linearGradient id="simNeedle" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="50%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <linearGradient id="gaugeBlade" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
          </defs>

          {/* Subtle center reference line */}
          <line x1="270" y1="20" x2="270" y2="330" stroke="#06B6D4" strokeOpacity="0.2" strokeDasharray="5 5" />

          {/* Throat plate & fabric cross-section */}
          <rect x="65" y="196" width="430" height="10" rx="2" fill="#334155" stroke="#475569" />
          {/* Needle slot */}
          <rect x="256" y="196" width="28" height="10" fill="#070B12" />
          {/* Fabric layer sitting on plate */}
          <rect x="90" y="186" width="380" height="8" rx="3" fill="#1E293B" stroke="#06B6D4" strokeOpacity="0.35" strokeDasharray="6 3" />

          {/* Feed dog elliptical animation */}
          <g transform={`translate(${kin.feedOffsetX}, ${kin.feedOffsetY})`}>
            <path
              d="M306 204 L314 190 L322 204 L330 190 L338 204 L346 190 L354 204 L362 190 L370 204 L370 218 L306 218 Z"
              fill={activeHotspot === 'feed-dog' ? '#F59E0B' : '#64748B'}
              fillOpacity={activeHotspot === 'feed-dog' ? '0.95' : '0.7'}
            />
          </g>

          {/* Thread take-up lever arc (top left) with exact rotated eyelet thread anchoring */}
          {(() => {
            const leverRad = (kin.takeUpAngleDeg * Math.PI) / 180;
            const localX = 48;
            const localY = -28;
            const tipX = localX * Math.cos(leverRad) - localY * Math.sin(leverRad);
            const tipY = localX * Math.sin(leverRad) + localY * Math.cos(leverRad);
            return (
              <g transform="translate(178, 86)">
                <circle cx="0" cy="0" r="14" fill="#0F172A" stroke="#475569" strokeWidth="2" />
                <g transform={`rotate(${kin.takeUpAngleDeg})`}>
                  <line
                    x1="0"
                    y1="0"
                    x2={localX}
                    y2={localY}
                    stroke={activeHotspot === 'take-up' ? '#F59E0B' : '#94A3B8'}
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  <circle cx={localX} cy={localY} r="5" fill="#070B12" stroke="#06B6D4" strokeWidth="2.5" />
                </g>
                {/* Dynamic upper thread path anchored precisely to eyelet */}
                <path
                  d={`M ${tipX.toFixed(1)} ${tipY.toFixed(1)} Q ${((tipX + 92) / 2 + 8).toFixed(1)} ${Math.min(tipY + 42, 46 + kin.needleOffsetY * 0.45).toFixed(1)} 92 ${(82 + kin.needleOffsetY).toFixed(1)}`}
                  fill="none"
                  stroke="#22D3EE"
                  strokeWidth="2.2"
                  strokeOpacity="0.92"
                  strokeLinecap="round"
                />
              </g>
            );
          })()}

          {/* Screw loosening torque indicator (animated curved arrow) */}
          <g
            transform={
              activeHotspot === 'needle-bar'
                ? 'translate(298, 92)'
                : activeHotspot === 'hook-looper'
                ? 'translate(342, 266)'
                : activeHotspot === 'feed-dog'
                ? 'translate(394, 214)'
                : 'translate(148, 86)'
            }
            opacity={kin.screwArrowOpacity}
          >
            <circle cx="0" cy="0" r="11" fill="#1E293B" stroke="#F59E0B" strokeWidth="2" />
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#F8FAFC" strokeWidth="2" />
            {/* CCW loosening curved arrow */}
            <path
              d="M -18 -6 A 19 19 0 0 1 12 -15"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <polygon points="10,-21 18,-13 8,-10" fill="#F59E0B" />
            <text x="22" y="-12" fill="#FBBF24" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              CCW
            </text>
          </g>

          {/* Needle Bar + Needle + Eye + Thread Loop */}
          <g transform={`translate(0, ${kin.needleOffsetY})`}>
            {/* Needle bar shaft */}
            <rect x="256" y="-42" width="28" height="120" rx="5" fill="url(#simNeedle)" />
            {/* Reference timing mark line */}
            <line x1="252" y1="54" x2="288" y2="54" stroke="#06B6D4" strokeWidth="2.5" />
            {/* Needle clamp */}
            <rect x="252" y="74" width="36" height="16" rx="3" fill="#475569" stroke="#94A3B8" strokeWidth="1" />

            {/* Needle blade (twin needles for Overlock, single for Lockstitch) */}
            {isOverlock ? (
              <>
                <rect x="260" y="90" width="5" height="90" rx="2" fill="#F8FAFC" />
                <rect x="275" y="90" width="5" height="90" rx="2" fill="#CBD5E1" />
                <ellipse cx="262.5" cy="166" rx="1.4" ry="5" fill="#070B12" />
                <ellipse cx="277.5" cy="166" rx="1.4" ry="5" fill="#070B12" />
              </>
            ) : (
              <>
                <path d="M266.5 90 L273.5 90 L272.5 168 L270 182 L267.5 168 Z" fill="#F8FAFC" />
                {/* Scarf cutaway groove */}
                <path d="M273 144 Q269 152 273 160" fill="#070B12" stroke="#06B6D4" strokeWidth="1" />
                {/* Needle eye */}
                <ellipse cx="270" cy="166" rx="1.6" ry="5.5" fill="#070B12" />
              </>
            )}

            {/* Expanding cyan thread loop on upstroke */}
            {kin.loopExpansion > 0.05 && (
              <path
                d={`M273 166 Q ${274 + kin.loopExpansion * 38} ${150 - kin.loopExpansion * 8} 273 142`}
                fill="none"
                stroke="#22D3EE"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}
          </g>

          {/* Lower Mechanism: Rotary Hook (Lockstitch) OR Loopers (Overlock) */}
          {!isOverlock ? (
            <g
              transform={`translate(${270 + kin.deviationOffsetMm * 28}, 270)`}
            >
              {/* Static outer housing */}
              <circle cx="0" cy="0" r="56" fill="#0B1120" stroke="#1E293B" strokeWidth="3" />
              {/* Rotating hook body */}
              <g transform={`rotate(${kin.hookAngleDeg})`}>
                <path
                  d="M-38 22 A44 44 0 1 0 40 -16"
                  fill="none"
                  stroke={severity === 'critical' ? '#EF4444' : '#06B6D4'}
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                {/* Sharp hook point */}
                <polygon points="34,-28 52,-12 28,-8" fill="#F59E0B" />
                {/* Bobbin drive tabs */}
                <line x1="-18" y1="0" x2="18" y2="0" stroke="#475569" strokeWidth="4" />
              </g>
              {/* Stationary inner bobbin case */}
              <circle cx="0" cy="0" r="22" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
              <circle cx="0" cy="0" r="8" fill="#070B12" stroke="#94A3B8" strokeWidth="1.5" />
            </g>
          ) : (
            <g>
              {/* Overlock lower looper oscillating */}
              <g transform={`translate(${kin.looperSwingX}, 0)`}>
                <path
                  d="M365 288 Q315 248 268 238"
                  fill="none"
                  stroke={severity === 'critical' ? '#EF4444' : '#06B6D4'}
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <polygon points="270,231 255,237 268,244" fill="#F59E0B" />
              </g>
              {/* Upper looper oscillating counter-phase */}
              <g transform={`translate(${-kin.looperSwingX * 0.45}, ${-Math.abs(kin.looperSwingX) * 0.5})`}>
                <path
                  d="M334 214 Q306 218 286 236"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <circle cx="286" cy="236" r="4" fill="#F59E0B" />
              </g>
            </g>
          )}

          {/* Feeler gauge insertion blade (slides in when aligned with timing window) */}
          <g
            transform={`translate(${kin.inTimingWindow ? 276 : 362}, 228)`}
            opacity={kin.inTimingWindow ? 1 : 0.38}
            style={{ transition: 'transform 220ms cubic-bezier(0.16,1,0.3,1), opacity 220ms ease' }}
          >
            <rect x="0" y="-4" width="70" height="8" rx="2" fill="url(#gaugeBlade)" />
            <rect x="64" y="-14" width="84" height="28" rx="5" fill="#1E293B" stroke="#F59E0B" strokeWidth="1.5" />
            <text x="106" y="4" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              {hotspot.primaryMeasurement.replace(/\s+/g, '')}
            </text>
          </g>

          {/* Deviation collision / miss alert overlay inside SVG */}
          {deviationMode !== 'optimal' && (
            <g transform="translate(18, 18)">
              <rect
                x="0"
                y="0"
                width="202"
                height="28"
                rx="6"
                fill={severity === 'critical' ? '#7F1D1D' : '#78350F'}
                fillOpacity="0.92"
                stroke={severity === 'critical' ? '#EF4444' : '#F59E0B'}
              />
              <text
                x="10"
                y="18"
                fill="#FFFFFF"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {deviationMode === 'early' ? 'OFFSET -0.5mm (EARLY)' : 'OFFSET +0.5mm (LATE)'}
              </text>
            </g>
          )}

          {/* Optimal window active badge */}
          {kin.inTimingWindow && deviationMode === 'optimal' && (
            <g transform="translate(18, 18)">
              <rect
                x="0"
                y="0"
                width="174"
                height="28"
                rx="6"
                fill="#083344"
                fillOpacity="0.92"
                stroke="#06B6D4"
              />
              <text
                x="10"
                y="18"
                fill="#67E8F9"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                ✓ GAUGE ALIGNED
              </text>
            </g>
          )}

          {/* Legend callouts at bottom */}
          <text x="16" y="336" fill="#94A3B8" fontSize="10" fontFamily="Hind Siliguri, sans-serif">
            {t.feelerGaugeLabel} ({hotspot.feelerGauge}) · {t.screwLoosenLabel} (CCW)
          </text>
        </svg>
        </MediaAnimationStage>
      </div>

      {/* Step-by-Step Crank Angle Slider */}
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="crank-angle-slider" className="font-medium text-slate-300">
            {t.stepSlider}
          </label>
          <span className="font-mono font-bold tabular-nums text-cyan-300">
            {formatAngle(kin.angleDeg)} / 360°
          </span>
        </div>
        <input
          id="crank-angle-slider"
          type="range"
          min={0}
          max={359}
          step={1}
          value={Math.round(kin.angleDeg)}
          onChange={(e) => {
            setIsPlaying(false);
            const val = Number(e.target.value);
            angleRef.current = val;
            setAngleDeg(val);
          }}
          className="timing-slider"
        />
      </div>

      {/* Factory-Floor Playback Controls (>=48px tap targets) */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          aria-pressed={isPlaying}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-cyan-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 cursor-pointer"
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.pause}</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.play}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setIsSlowMo((prev) => !prev)}
          aria-pressed={isSlowMo}
          className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            isSlowMo
              ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
              : 'border-slate-700 bg-slate-900/80 text-slate-200 hover:border-slate-500'
          }`}
        >
          <Turtle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.slowMo}</span>
        </button>

        <button
          type="button"
          onClick={() => setZoomIdx((prev) => (prev + 1) % ZOOM_LEVELS.length)}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-500/60 hover:text-cyan-200 cursor-pointer"
        >
          <ZoomIn className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="font-mono tabular-nums">
            {t.zoom} {zoomScale}×
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            setAngleDeg(hotspot.optimalAngleDeg);
            angleRef.current = hotspot.optimalAngleDeg;
            setZoomIdx(0);
          }}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-slate-500 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.reset}</span>
        </button>
      </div>
    </div>
  );
};
