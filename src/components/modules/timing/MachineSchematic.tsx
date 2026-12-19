import React from 'react';
import { HotspotId, Language, MachineModel } from '../../../types/stitchspy';
import { TRANSLATIONS } from '../../../i18n/translations';

interface MachineSchematicProps {
  machine: MachineModel;
  activeHotspot: HotspotId;
  onSelectHotspot: (id: HotspotId) => void;
  language: Language;
}

const HOTSPOT_ORDER: HotspotId[] = ['take-up', 'needle-bar', 'feed-dog', 'hook-looper'];

export const MachineSchematic: React.FC<MachineSchematicProps> = ({
  machine,
  activeHotspot,
  onSelectHotspot,
  language,
}) => {
  const t = TRANSLATIONS[language].schematic;
  const isOverlock = machine.category === 'overlock';

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-100 sm:text-lg">{t.title}</h2>
          <p className="text-xs text-slate-400 sm:text-sm">{t.subtitle}</p>
        </div>
        <span className="font-mono text-xs font-medium text-cyan-300 whitespace-nowrap">
          {isOverlock ? t.overlockView : t.lockstitchView}
        </span>
      </div>

      {/* Interactive schematic canvas */}
      <div className="blueprint-grid relative w-full overflow-hidden rounded-xl border border-slate-800/90 bg-[#080C14] aspect-[16/10]">
        <svg
          viewBox="0 0 640 400"
          className="h-full w-full select-none"
          role="img"
          aria-label={`${machine.fullName} timing schematic`}
        >
          <defs>
            <linearGradient id="headMetal" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id="steelShaft" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#64748B" />
              <stop offset="45%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="cyanGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.04" />
            </linearGradient>
          </defs>

          {/* Reference centerlines */}
          <line x1="265" y1="24" x2="265" y2="365" stroke="#06B6D4" strokeOpacity="0.22" strokeDasharray="5 5" />
          <line x1="120" y1="254" x2="540" y2="254" stroke="#94A3B8" strokeOpacity="0.25" strokeDasharray="4 4" />

          {!isOverlock ? (
            /* LOCKSTITCH HEAD (JUKI DDL-8700 / JACK A4 / BROTHER S-7100A) */
            <g>
              {/* Main machine bed */}
              <rect x="64" y="256" width="512" height="92" rx="14" fill="url(#headMetal)" stroke="#334155" strokeWidth="2" />
              <rect x="78" y="252" width="484" height="8" rx="3" fill="#475569" />
              {/* Vertical pillar */}
              <rect x="444" y="64" width="114" height="202" rx="18" fill="url(#headMetal)" stroke="#334155" strokeWidth="2" />
              {/* Upper arm */}
              <path
                d="M196 72 C196 54 212 48 232 48 L516 48 C544 48 558 62 558 88 L558 118 L340 118 L296 146 L296 196 L204 196 L204 114 Z"
                fill="url(#headMetal)"
                stroke="#334155"
                strokeWidth="2"
              />
              {/* Handwheel on right */}
              <rect x="558" y="66" width="24" height="86" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="2" />
              <line x1="564" y1="84" x2="576" y2="84" stroke="#06B6D4" strokeOpacity="0.5" strokeWidth="2" />
              <line x1="564" y1="109" x2="576" y2="109" stroke="#06B6D4" strokeOpacity="0.5" strokeWidth="2" />
              <line x1="564" y1="134" x2="576" y2="134" stroke="#06B6D4" strokeOpacity="0.5" strokeWidth="2" />

              {/* Take-up lever assembly */}
              <path d="M214 68 L234 94 L224 102 L202 74 Z" fill="#94A3B8" stroke="#CBD5E1" strokeWidth="1.5" />
              <circle cx="212" cy="72" r="4" fill="#0B0F19" stroke="#F59E0B" strokeWidth="2" />

              {/* Needle bar cutaway */}
              <rect x="256" y="72" width="18" height="106" rx="4" fill="url(#steelShaft)" />
              {/* Lower bushing mark */}
              <rect x="248" y="162" width="34" height="10" rx="2" fill="#0F172A" stroke="#06B6D4" strokeWidth="1.5" />
              {/* Presser bar */}
              <rect x="284" y="114" width="10" height="122" rx="3" fill="#64748B" />
              <path d="M276 238 L314 238 L322 232 L322 246 L276 246 Z" fill="#94A3B8" />
              {/* Needle */}
              <line x1="265" y1="178" x2="265" y2="268" stroke="#F8FAFC" strokeWidth="3.5" strokeLinecap="round" />

              {/* Feed dog teeth */}
              <path
                d="M312 252 L318 242 L324 252 L330 242 L336 252 L342 242 L348 252 L354 242 L360 252 Z"
                fill="#F59E0B"
                fillOpacity="0.88"
              />
              {/* Rotary hook cutaway chamber */}
              <circle cx="265" cy="296" r="42" fill="#0B0F19" stroke="#06B6D4" strokeOpacity="0.55" strokeWidth="2" />
              <path d="M236 306 A30 30 0 1 0 292 282" stroke="#CBD5E1" strokeWidth="7" strokeLinecap="round" fill="none" />
              <path d="M286 270 L299 286 L280 288 Z" fill="#F59E0B" />
              <circle cx="265" cy="296" r="14" fill="#1E293B" stroke="#64748B" strokeWidth="2" />

              {/* Connecting shaft under bed */}
              <rect x="307" y="290" width="160" height="12" rx="3" fill="#334155" />
              <text x="322" y="80" fill="#CBD5E1" fontSize="15" fontFamily="Barlow, sans-serif" fontWeight="700" letterSpacing="1.4">
                {machine.fullName}
              </text>
              <text x="322" y="98" fill="#64748B" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                {machine.needleSystem} · {machine.maxSpeedRpm} RPM
              </text>
            </g>
          ) : (
            /* 4-THREAD OVERLOCK HEAD (JUKI MO-6714S / PEGASUS M700) */
            <g>
              {/* Overlock main body */}
              <path
                d="M110 242 L488 242 L530 198 L530 82 C530 62 512 52 490 52 L240 52 C214 52 198 68 198 92 L198 158 L128 198 L110 242 Z"
                fill="url(#headMetal)"
                stroke="#334155"
                strokeWidth="2"
              />
              {/* Base bed */}
              <rect x="92" y="242" width="468" height="108" rx="14" fill="url(#headMetal)" stroke="#334155" strokeWidth="2" />
              {/* Throat plate */}
              <rect x="130" y="236" width="248" height="10" rx="3" fill="#64748B" />
              {/* Handwheel */}
              <rect x="530" y="72" width="28" height="96" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="2" />

              {/* Thread tension dials row */}
              {[338, 376, 414, 452].map((cx, i) => (
                <g key={cx}>
                  <circle cx={cx} cy={128} r="14" fill="#0F172A" stroke={i < 2 ? '#06B6D4' : '#F59E0B'} strokeWidth="2" />
                  <circle cx={cx} cy={128} r="5" fill="#475569" />
                </g>
              ))}

              {/* Upper thread take-up eyelet */}
              <path d="M222 72 L252 72 L252 84 L222 84 Z" fill="#94A3B8" />
              <circle cx="236" cy="70" r="5" fill="#0B0F19" stroke="#F59E0B" strokeWidth="2" />

              {/* Twin needle bar & needles (DCx27) */}
              <rect x="272" y="64" width="20" height="114" rx="4" fill="url(#steelShaft)" />
              <rect x="268" y="176" width="28" height="14" rx="3" fill="#475569" />
              <line x1="276" y1="190" x2="276" y2="256" stroke="#F8FAFC" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="288" y1="190" x2="288" y2="256" stroke="#CBD5E1" strokeWidth="2.8" strokeLinecap="round" />

              {/* Differential feed dogs */}
              <path
                d="M192 238 L198 228 L204 238 L210 228 L216 238 L222 228 L228 238 L234 228 L240 238 Z"
                fill="#F59E0B"
                fillOpacity="0.9"
              />

              {/* Looper chamber cutaway */}
              <rect x="256" y="252" width="144" height="78" rx="12" fill="#0B0F19" stroke="#06B6D4" strokeOpacity="0.5" strokeWidth="2" />
              {/* Lower looper arm */}
              <path d="M368 300 Q320 278 272 276" stroke="#06B6D4" strokeWidth="7" strokeLinecap="round" fill="none" />
              <circle cx="272" cy="276" r="4" fill="#F59E0B" />
              {/* Upper looper arc */}
              <path d="M332 254 Q306 254 294 274" stroke="#CBD5E1" strokeWidth="6" strokeLinecap="round" fill="none" />
              <circle cx="294" cy="274" r="3.5" fill="#F59E0B" />

              {/* Upper knife blade hint */}
              <path d="M250 182 L262 240 L250 240 Z" fill="#94A3B8" fillOpacity="0.55" />

              <text x="330" y="90" fill="#94A3B8" fontSize="14" fontFamily="Barlow, sans-serif" fontWeight="700" letterSpacing="1.5">
                {machine.fullName}
              </text>
              <text x="330" y="106" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                {machine.needleSystem} · {machine.maxSpeedRpm} RPM
              </text>
            </g>
          )}
        </svg>

        {/* Interactive HTML Hotspot Buttons (>=48px touch targets over schematic) */}
        {HOTSPOT_ORDER.map((hotspotId) => {
          const hotspot = machine.hotspots[hotspotId];
          const isActive = hotspotId === activeHotspot;
          return (
            <button
              key={hotspotId}
              type="button"
              onClick={() => onSelectHotspot(hotspotId)}
              aria-pressed={isActive}
              aria-label={`${hotspot.label[language]} — ${hotspot.primaryMeasurement}`}
              style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-cyan-400 cursor-pointer"
            >
              {/* Outer animated ring */}
              <span
                className={`absolute h-10 w-10 rounded-full border-2 ${
                  isActive
                    ? 'border-amber-400/90 animate-ping'
                    : 'border-cyan-400/70 animate-ping'
                }`}
                style={{ animationDuration: '2.2s' }}
                aria-hidden="true"
              />
              {/* Core button marker */}
              <span
                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 font-mono text-[10px] font-bold transition-transform duration-150 group-hover:scale-110 ${
                  isActive
                    ? 'border-slate-950 bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.75)]'
                    : 'border-slate-950 bg-cyan-400 text-slate-950 shadow-[0_0_16px_rgba(6,182,212,0.65)]'
                }`}
              >
                {hotspot.code.slice(0, 2)}
              </span>
              {/* Compact label chip positioned cleanly off the pin */}
              <span
                className={`pointer-events-none absolute left-1/2 top-[calc(100%-2px)] hidden -translate-x-1/2 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold shadow-lg sm:block ${
                  isActive
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-900/95 text-slate-200 border border-slate-700'
                }`}
              >
                {hotspot.shortLabel[language]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tactile 4-part selector strip (especially convenient for gloved thumbs on mobile) */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {HOTSPOT_ORDER.map((hotspotId) => {
          const hotspot = machine.hotspots[hotspotId];
          const isActive = hotspotId === activeHotspot;
          return (
            <button
              key={hotspotId}
              type="button"
              onClick={() => onSelectHotspot(hotspotId)}
              aria-pressed={isActive}
              className={`flex min-h-[52px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                isActive
                  ? 'border-amber-400/70 bg-amber-500/12 text-amber-100'
                  : 'border-slate-800 bg-slate-900/50 text-slate-300 hover:border-cyan-500/40 hover:text-slate-100'
              }`}
            >
              <span className="truncate w-full text-xs font-semibold">
                {hotspot.shortLabel[language]}
              </span>
              <span className="mt-0.5 font-mono text-xs tabular-nums text-cyan-300">
                {hotspot.primaryMeasurement}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
