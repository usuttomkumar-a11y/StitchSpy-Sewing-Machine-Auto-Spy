import React, { useEffect, useState } from 'react';
import { Activity, Pause, Play, PlugZap, SearchCheck } from 'lucide-react';
import { ErrorCodeEntry, PcbComponentId, PcbConnectorId } from '../../../types/errors';
import { Language } from '../../../types/stitchspy';
import { MediaAnimationStage } from '../../MediaAnimationStage';

interface PcbRepairVisualizerProps {
  entry: ErrorCodeEntry;
  language: Language;
}

type RepairStage = 'unplug' | 'probe' | 'inspect';

const CONNECTOR_COORDS: Record<PcbConnectorId, { x: number; y: number; w: number; h: number; label: string; dx: number; dy: number }> = {
  'CN-PWR': { x: 64, y: 112, w: 34, h: 60, label: 'CN-PWR', dx: -16, dy: 0 },
  'CN-PED': { x: 204, y: 292, w: 72, h: 28, label: 'CN-PED', dx: 0, dy: 14 },
  'CN-MTR': { x: 354, y: 256, w: 78, h: 32, label: 'CN-MTR', dx: 0, dy: 16 },
  'CN-ENC': { x: 526, y: 112, w: 36, h: 62, label: 'CN-ENC', dx: 16, dy: 0 },
  'CN-SW': { x: 526, y: 236, w: 36, h: 58, label: 'CN-SW', dx: 16, dy: 0 },
};

const COMPONENT_RECTS: Record<PcbComponentId, { x: number; y: number; w: number; h: number; label: string }> = {
  fuse: { x: 164, y: 112, w: 46, h: 86, label: 'F1 FUSE' },
  rectifier: { x: 108, y: 102, w: 46, h: 64, label: 'BR1 REC' },
  capacitor: { x: 234, y: 102, w: 68, h: 88, label: 'C1/C2 400V' },
  mcu: { x: 312, y: 108, w: 96, h: 82, label: 'MCU / EEPROM' },
  igbt: { x: 348, y: 198, w: 94, h: 54, label: 'IGBT MOD' },
  sensor: { x: 466, y: 110, w: 52, h: 174, label: 'SENSOR I/O' },
};

export const PcbRepairVisualizer: React.FC<PcbRepairVisualizerProps> = ({ entry, language }) => {
  const [stage, setStage] = useState<RepairStage>('probe');
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [pulsePhase, setPulsePhase] = useState<boolean>(false);

  // Reset stage when switching error code
  useEffect(() => {
    setStage('unplug');
  }, [entry.id]);

  // Smooth step cycler between Unplug -> Probe -> Inspect
  useEffect(() => {
    if (!autoPlay) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setPulsePhase((p) => !p);
    }, 900);

    const stageTimer = window.setInterval(() => {
      setStage((prev) =>
        prev === 'unplug' ? 'probe' : prev === 'probe' ? 'inspect' : 'unplug'
      );
    }, 3400);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(stageTimer);
    };
  }, [autoPlay]);

  const activeConn = CONNECTOR_COORDS[entry.unplugConnector];
  const activeComp = COMPONENT_RECTS[entry.inspectComponent];
  const [rx, ry] = entry.multimeter.redXY;
  const [bx, by] = entry.multimeter.blackXY;

  const stages: { id: RepairStage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    {
      id: 'unplug',
      label: language === 'bn' ? '১. সকেট খুলুন' : '1. Unplug Socket',
      icon: PlugZap,
    },
    {
      id: 'probe',
      label: language === 'bn' ? '২. মাল্টিমিটার' : '2. Multimeter',
      icon: Activity,
    },
    {
      id: 'inspect',
      label: language === 'bn' ? '৩. পার্টস চেক' : '3. Inspect Part',
      icon: SearchCheck,
    },
  ];

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-100 sm:text-lg">
            {language === 'bn'
              ? 'ইন্টারেক্টিভ PCB রিপেয়ার অ্যানিমেশন'
              : 'Interactive PCB Repair Diagram'}
          </h3>
          <p className="text-xs text-slate-400">
            {entry.unplugConnector} · {entry.componentName[language]} ·{' '}
            <span className="font-mono text-amber-300">{entry.multimeter.mode}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAutoPlay((p) => !p)}
          aria-pressed={autoPlay}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 text-xs font-semibold text-slate-100 hover:border-cyan-500/60 cursor-pointer"
        >
          {autoPlay ? (
            <>
              <Pause className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              <span>{language === 'bn' ? 'থামান' : 'Pause'}</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              <span>{language === 'bn' ? 'চালান' : 'Play'}</span>
            </>
          )}
        </button>
      </div>

      {/* Stage selector buttons */}
      <div className="mb-3 grid grid-cols-3 gap-2">
        {stages.map(({ id, label, icon: Icon }) => {
          const active = stage === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setStage(id);
              }}
              aria-pressed={active}
              className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                active
                  ? 'border-cyan-400 bg-cyan-500/18 text-cyan-100'
                  : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive PCB SVG */}
      <div className="relative w-full overflow-hidden rounded-xl border border-slate-800 bg-[#050A0E] aspect-[16/10]">
        <MediaAnimationStage
          animationUrl={entry.animationUrl}
          alt={`${entry.code} control board PCB troubleshooting diagram`}
        >
        <svg
          viewBox="0 0 640 380"
          className="h-full w-full select-none"
          role="img"
          aria-label={`${entry.code} control board PCB troubleshooting diagram`}
          data-testid="pcb-repair-svg"
          data-stage={stage}
        >
          {/* Main PCB Solder-Mask Board */}
          <rect x="78" y="48" width="468" height="264" rx="14" fill="#0B221F" stroke="#1E4A42" strokeWidth="2.5" />
          {/* Mounting holes */}
          {[[96, 66], [528, 66], [96, 294], [528, 294]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="7" fill="#050A0E" stroke="#D4AF37" strokeWidth="2.5" />
          ))}

          {/* Copper PCB trace rails */}
          <g stroke="#1D5C52" strokeWidth="2" fill="none" opacity="0.8">
            <path d="M98 134 H164 V150 H234" />
            <path d="M302 146 H312 M408 146 H468" />
            <path d="M358 190 V206 H420" />
            <path d="M240 292 V234 H348" />
            <path d="M442 224 H498 V256" />
          </g>

          {/* Board label */}
          <text x="116" y="72" fill="#5EEAD4" fillOpacity="0.65" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">
            STITCHSPY PCB · {entry.code}
          </text>

          {/* Static components */}
          {/* BR1 Rectifier */}
          <rect x="112" y="106" width="38" height="56" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
          <text x="131" y="138" textAnchor="middle" fill="#CBD5E1" fontSize="9" fontFamily="JetBrains Mono, monospace">BR1</text>

          {/* F1 Fuse */}
          <rect x="170" y="118" width="34" height="74" rx="4" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="177" y="128" width="20" height="54" rx="3" fill="#E2E8F0" fillOpacity="0.18" stroke="#CBD5E1" />
          <line x1="187" y1="130" x2="187" y2="180" stroke="#FBBF24" strokeWidth="1.8" />
          <text x="187" y="112" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono, monospace">F1</text>

          {/* Bulk Capacitors */}
          <circle cx="256" cy="144" r="22" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
          <circle cx="256" cy="144" r="14" fill="#1E293B" />
          <path d="M244 134 L268 154 M268 134 L244 154" stroke="#475569" strokeWidth="1.5" />
          <circle cx="286" cy="144" r="14" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
          <text x="268" y="182" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono, monospace">400V DC</text>

          {/* Center MCU */}
          <rect x="320" y="116" width="80" height="66" rx="5" fill="#111827" stroke="#64748B" strokeWidth="1.5" />
          <text x="360" y="148" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">MCU</text>
          <text x="360" y="162" textAnchor="middle" fill="#64748B" fontSize="8" fontFamily="JetBrains Mono, monospace">EEPROM</text>

          {/* IGBT Power Module + Heatsink fins */}
          <rect x="352" y="202" width="86" height="44" rx="4" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
          {[362, 374, 386, 398, 410, 422].map((fx) => (
            <line key={fx} x1={fx} y1="205" x2={fx} y2="218" stroke="#64748B" strokeWidth="3" />
          ))}
          <text x="395" y="236" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">IGBT U·V·W</text>

          {/* Sensor / IO driver strip */}
          <rect x="472" y="116" width="40" height="162" rx="4" fill="#111827" stroke="#475569" strokeWidth="1.5" />
          <text x="492" y="202" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono, monospace" transform="rotate(-90 492 202)">
            SENSOR / IO
          </text>

          {/* Perimeter Connectors */}
          {Object.entries(CONNECTOR_COORDS).map(([id, c]) => {
            const isTarget = id === entry.unplugConnector;
            const slideX = isTarget && stage === 'unplug' ? (pulsePhase ? c.dx * 1.4 : c.dx * 0.4) : 0;
            const slideY = isTarget && stage === 'unplug' ? (pulsePhase ? c.dy * 1.4 : c.dy * 0.4) : 0;
            return (
              <g
                key={id}
                transform={`translate(${slideX}, ${slideY})`}
                style={{ transition: 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              >
                <rect
                  x={c.x}
                  y={c.y}
                  width={c.w}
                  height={c.h}
                  rx="4"
                  fill={isTarget ? '#F59E0B' : '#CBD5E1'}
                  stroke={isTarget ? '#FEF3C7' : '#475569'}
                  strokeWidth={isTarget ? 2.5 : 1.5}
                />
                <text
                  x={c.x + c.w / 2}
                  y={c.y + c.h / 2 + 3}
                  textAnchor="middle"
                  fill="#0B0F19"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  {c.label.replace('CN-', '')}
                </text>
              </g>
            );
          })}

          {/* Stage 1: Animated Unplug Highlight */}
          {stage === 'unplug' && (
            <g>
              <rect
                x={activeConn.x - 6}
                y={activeConn.y - 6}
                width={activeConn.w + 12}
                height={activeConn.h + 12}
                rx="8"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              <rect x="180" y="328" width="280" height="32" rx="8" fill="#78350F" stroke="#F59E0B" />
              <text x="320" y="348" textAnchor="middle" fill="#FEF3C7" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                UNPLUG: {entry.unplugConnector}
              </text>
            </g>
          )}

          {/* Stage 3: Component inspection pulsing highlight */}
          {stage === 'inspect' && (
            <g>
              <rect
                x={activeComp.x - 4}
                y={activeComp.y - 4}
                width={activeComp.w + 8}
                height={activeComp.h + 8}
                rx="8"
                fill={entry.severity === 'critical' ? '#EF4444' : '#F59E0B'}
                fillOpacity={pulsePhase ? 0.28 : 0.12}
                stroke={entry.severity === 'critical' ? '#F87171' : '#FBBF24'}
                strokeWidth="3"
              />
              <rect x="165" y="328" width="310" height="32" rx="8" fill="#0F172A" stroke="#F59E0B" />
              <text x="320" y="348" textAnchor="middle" fill="#FDE68A" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                CHECK: {activeComp.label}
              </text>
            </g>
          )}

          {/* Stage 2: Animated Red/Black Multimeter Probes & Live Reading */}
          {stage === 'probe' && (
            <g>
              {/* Red (+) probe descending onto redXY */}
              <g
                transform={`translate(${rx}, ${ry - (pulsePhase ? 0 : 12)})`}
                style={{ transition: 'transform 450ms cubic-bezier(0.16,1,0.3,1)' }}
              >
                <line x1="0" y1="0" x2="-24" y2="-56" stroke="#EF4444" strokeWidth="7" strokeLinecap="round" />
                <line x1="0" y1="0" x2="-6" y2="-14" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="0" cy="0" r="6" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
                <rect x="-49" y="-76" width="42" height="18" rx="4" fill="#0B0F19" stroke="#EF4444" strokeWidth="1.2" />
                <text x="-28" y="-64" textAnchor="middle" fill="#FCA5A5" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                  +RED
                </text>
              </g>
              {/* Black (-) probe descending onto blackXY */}
              <g
                transform={`translate(${bx}, ${by - (pulsePhase ? 0 : 12)})`}
                style={{ transition: 'transform 450ms cubic-bezier(0.16,1,0.3,1)' }}
              >
                <line x1="0" y1="0" x2="24" y2="-56" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
                <line x1="0" y1="0" x2="6" y2="-14" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="0" cy="0" r="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
                <rect x="7" y="-76" width="42" height="18" rx="4" fill="#0B0F19" stroke="#38BDF8" strokeWidth="1.2" />
                <text x="28" y="-64" textAnchor="middle" fill="#BAE6FD" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                  -BLK
                </text>
              </g>
              {/* Digital Multimeter readout badge inside bottom bar */}
              <rect x="130" y="324" width="380" height="38" rx="8" fill="#083344" stroke="#06B6D4" strokeWidth="1.5" />
              <text x="320" y="348" textAnchor="middle" fill="#67E8F9" fontSize="12.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                [{entry.multimeter.mode}] EXPECTED: {entry.multimeter.expectedReading}
              </text>
            </g>
          )}
        </svg>
        </MediaAnimationStage>
      </div>

      {/* Contextual instruction card for the active step */}
      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-800/80 pt-4 text-sm sm:grid-cols-2">
        <div>
          <div className="text-xs font-medium text-slate-400">
            {stage === 'unplug'
              ? language === 'bn'
                ? 'কানেক্টর নির্দেশনা'
                : 'Connector Action'
              : stage === 'probe'
              ? language === 'bn'
                ? 'প্রোব বসানোর স্থান'
                : 'Probe Placement'
              : language === 'bn'
              ? 'পার্টস পরীক্ষা'
              : 'Component Inspection'}
          </div>
          <p className="mt-1 leading-relaxed text-slate-100">
            {stage === 'unplug'
              ? entry.unplugInstruction[language]
              : stage === 'probe'
              ? `${entry.multimeter.redPointLabel[language]} (+ Red) · ${entry.multimeter.blackPointLabel[language]} (- Black)`
              : entry.componentCheck[language]}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
          <div className="text-xs text-slate-400">
            {language === 'bn' ? 'প্রত্যাশিত রিডিং' : 'Expected Reading'} · {entry.multimeter.mode}
          </div>
          <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-cyan-300">
            {entry.multimeter.expectedReading}
          </div>
          <p className="mt-1 text-xs text-slate-300">{entry.multimeter.passNote[language]}</p>
        </div>
      </div>
    </div>
  );
};
