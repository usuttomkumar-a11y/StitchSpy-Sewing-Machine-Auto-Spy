import { useMemo } from 'react';
import {
  AssemblyMode,
  ExplodedPart,
  PartMotionState,
} from '../../../types/catalog';
import { Language } from '../../../types/stitchspy';
import { computePartTransform } from '../../../utils/catalogHelpers';

interface ExplodedViewSvgProps {
  assemblyTitle: string;
  parts: ExplodedPart[];
  orderedParts: ExplodedPart[];
  visiblePartIds: Set<string>;
  selectedPartId: string;
  activeStepIndex: number;
  mode: AssemblyMode;
  explodedOverview: boolean;
  zoom: number;
  slowMo: boolean;
  language: Language;
  onSelectPart: (partId: string) => void;
}

function renderMechanicalShape(
  part: ExplodedPart,
  isActive: boolean,
  accentStroke: string
) {
  const hw = part.width / 2;
  const hh = part.height / 2;

  switch (part.shape) {
    case 'screw':
      return (
        <g>
          {/* Threaded shaft */}
          <rect
            x={-hw}
            y={-5}
            width={part.width * 0.62}
            height={10}
            rx={2}
            fill={isActive ? '#334155' : '#1E293B'}
            stroke={accentStroke}
            strokeWidth={isActive ? 2 : 1.3}
          />
          {[-16, -10, -4, 2].map((tx) => (
            <line
              key={tx}
              x1={tx}
              y1={-5}
              x2={tx + 2}
              y2={5}
              stroke={accentStroke}
              strokeWidth={1.1}
              opacity={0.75}
            />
          ))}
          {/* Hex / slotted head */}
          <rect
            x={part.width * 0.12}
            y={-hh}
            width={part.width * 0.38}
            height={part.height}
            rx={4}
            fill={isActive ? '#475569' : '#334155'}
            stroke={accentStroke}
            strokeWidth={isActive ? 2.2 : 1.5}
          />
          <line
            x1={part.width * 0.24}
            y1={-hh + 4}
            x2={part.width * 0.24}
            y2={hh - 4}
            stroke="#0B0F19"
            strokeWidth={2}
          />
        </g>
      );

    case 'washer':
      return (
        <g>
          <ellipse
            cx={0}
            cy={0}
            rx={hw}
            ry={hh}
            fill={isActive ? '#1E293B' : '#0F172A'}
            stroke={accentStroke}
            strokeWidth={isActive ? 2.4 : 1.6}
          />
          <ellipse
            cx={0}
            cy={0}
            rx={hw * 0.48}
            ry={hh * 0.46}
            fill="#070C14"
            stroke={accentStroke}
            strokeWidth={1.2}
          />
          {/* Split lock notch */}
          <line
            x1={hw * 0.3}
            y1={hh * 0.2}
            x2={hw * 0.72}
            y2={hh * 0.85}
            stroke="#070C14"
            strokeWidth={2.5}
          />
        </g>
      );

    case 'spring':
      return (
        <g>
          <path
            d={`M ${-hw + 4} 0 L ${-hw + 12} ${-hh + 4} L ${-hw + 22} ${hh - 4} L ${-hw + 32} ${-hh + 4} L ${-hw + 42} ${hh - 4} L ${hw - 4} 0`}
            fill="none"
            stroke={accentStroke}
            strokeWidth={isActive ? 3.2 : 2.3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );

    case 'bushing':
      return (
        <g>
          <rect
            x={-hw}
            y={-hh}
            width={part.width}
            height={part.height}
            rx={6}
            fill={isActive ? '#3D2E14' : '#261E11'}
            stroke={accentStroke}
            strokeWidth={isActive ? 2.4 : 1.5}
          />
          <rect
            x={-hw + 8}
            y={-hh + 8}
            width={part.width - 16}
            height={part.height - 16}
            rx={3}
            fill="#0B0F19"
            stroke="#94A3B8"
            strokeWidth={1}
            strokeDasharray="3 2"
          />
          {/* Oil port hole */}
          <circle cx={0} cy={-hh + 5} r={2.5} fill="#06B6D4" />
        </g>
      );

    case 'needle-bar':
      return (
        <g>
          <rect
            x={-hw * 0.65}
            y={-hh}
            width={part.width * 0.65}
            height={part.height}
            rx={5}
            fill={isActive ? '#334155' : '#1E293B'}
            stroke={accentStroke}
            strokeWidth={isActive ? 2.2 : 1.5}
          />
          {/* Timing rise engraved lines */}
          <line
            x1={-hw * 0.55}
            y1={-18}
            x2={hw * 0.55}
            y2={-18}
            stroke="#F59E0B"
            strokeWidth={1.8}
          />
          <line
            x1={-hw * 0.55}
            y1={2}
            x2={hw * 0.55}
            y2={2}
            stroke="#06B6D4"
            strokeWidth={1.8}
          />
          {/* Needle tip descending */}
          <line
            x1={0}
            y1={hh}
            x2={0}
            y2={hh + 26}
            stroke="#E2E8F0"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <circle cx={0} cy={hh + 21} r={1.6} fill="#0B0F19" />
        </g>
      );

    case 'clamp':
      return (
        <g>
          <rect
            x={-hw}
            y={-hh}
            width={part.width}
            height={part.height}
            rx={7}
            fill={isActive ? '#1E3A5F' : '#1E293B'}
            stroke={accentStroke}
            strokeWidth={isActive ? 2.4 : 1.6}
          />
          <circle cx={0} cy={0} r={8} fill="#0B0F19" stroke={accentStroke} strokeWidth={1.5} />
          <path
            d={`M ${-hw + 4} ${hh - 2} Q 0 ${hh + 10} ${hw - 4} ${hh - 2}`}
            fill="none"
            stroke="#06B6D4"
            strokeWidth={2}
          />
        </g>
      );

    case 'hook':
      return (
        <g>
          <circle
            cx={0}
            cy={0}
            r={Math.min(hw, hh)}
            fill={isActive ? '#162836' : '#0F172A'}
            stroke={accentStroke}
            strokeWidth={isActive ? 2.8 : 2}
          />
          <circle
            cx={0}
            cy={0}
            r={Math.min(hw, hh) * 0.72}
            fill="#070C14"
            stroke="#475569"
            strokeWidth={1.5}
            strokeDasharray="6 4"
          />
          {/* Sharp hook point beak */}
          <path
            d={`M ${-hw * 0.25} ${-hh * 0.85} L ${hw * 0.35} ${-hh * 0.92} L ${hw * 0.1} ${-hh * 0.62} Z`}
            fill="#F59E0B"
            stroke="#FEF3C7"
            strokeWidth={1}
          />
          {/* Center drive bore */}
          <circle cx={0} cy={0} r={9} fill="#334155" stroke="#94A3B8" strokeWidth={1.5} />
        </g>
      );

    case 'bobbin-case':
      return (
        <g>
          <circle
            cx={0}
            cy={0}
            r={Math.min(hw, hh)}
            fill={isActive ? '#1E293B' : '#111827'}
            stroke={accentStroke}
            strokeWidth={isActive ? 2.4 : 1.7}
          />
          <circle cx={0} cy={0} r={Math.min(hw, hh) * 0.56} fill="#070C14" stroke="#64748B" strokeWidth={1.4} />
          {/* Latch lever */}
          <rect
            x={-16}
            y={-5}
            width={32}
            height={10}
            rx={3}
            fill="#475569"
            stroke={accentStroke}
            strokeWidth={1.2}
          />
        </g>
      );

    case 'looper':
      return (
        <g>
          <path
            d={`M ${-hw} ${hh * 0.6} Q ${-hw * 0.1} ${-hh * 0.95} ${hw * 0.95} ${-hh * 0.25} L ${hw * 0.65} ${hh * 0.35} Q ${-hw * 0.15} ${-hh * 0.1} ${-hw * 0.55} ${hh * 0.85} Z`}
            fill={isActive ? '#1E3440' : '#16222E'}
            stroke={accentStroke}
            strokeWidth={isActive ? 2.4 : 1.6}
          />
          {/* Thread eyelet */}
          <circle cx={hw * 0.6} cy={-hh * 0.15} r={3.5} fill="#0B0F19" stroke="#F59E0B" strokeWidth={1.4} />
        </g>
      );

    case 'feed-dog':
      return (
        <g>
          <rect
            x={-hw}
            y={-hh + 10}
            width={part.width}
            height={part.height - 10}
            rx={4}
            fill={isActive ? '#1E293B' : '#0F172A'}
            stroke={accentStroke}
            strokeWidth={isActive ? 2.4 : 1.6}
          />
          {/* Machined gripping teeth */}
          {Array.from({ length: Math.max(4, Math.floor(part.width / 14)) }).map((_, i, arr) => {
            const tx = -hw + 8 + (i * (part.width - 16)) / Math.max(1, arr.length - 1);
            return (
              <polygon
                key={i}
                points={`${tx - 5},${-hh + 10} ${tx},${-hh} ${tx + 5},${-hh + 10}`}
                fill={accentStroke}
              />
            );
          })}
          {/* Mounting slots */}
          <rect x={-hw + 14} y={-2} width={16} height={8} rx={3} fill="#070C14" />
          <rect x={hw - 30} y={-2} width={16} height={8} rx={3} fill="#070C14" />
        </g>
      );

    case 'plate':
    default:
      return (
        <g>
          <rect
            x={-hw}
            y={-hh}
            width={part.width}
            height={part.height}
            rx={5}
            fill={isActive ? '#1F2937' : '#111827'}
            stroke={accentStroke}
            strokeWidth={isActive ? 2.4 : 1.6}
          />
          {/* Needle hole & feed slots */}
          <circle cx={0} cy={0} r={4.5} fill="#06B6D4" fillOpacity={0.35} stroke="#67E8F9" strokeWidth={1.1} />
          <rect x={-hw * 0.62} y={-4} width={hw * 0.42} height={8} rx={2} fill="#070C14" />
          <rect x={hw * 0.2} y={-4} width={hw * 0.42} height={8} rx={2} fill="#070C14" />
        </g>
      );
  }
}

export function ExplodedViewSvg({
  assemblyTitle,
  parts,
  orderedParts,
  visiblePartIds,
  selectedPartId,
  activeStepIndex,
  mode,
  explodedOverview,
  zoom,
  slowMo,
  language,
  onSelectPart,
}: ExplodedViewSvgProps) {
  const transitionMs = slowMo ? 1200 : 550;

  const motions = useMemo(() => {
    const map = new Map<string, PartMotionState>();
    for (const part of parts) {
      map.set(
        part.id,
        computePartTransform(part, activeStepIndex, orderedParts, mode, explodedOverview)
      );
    }
    return map;
  }, [parts, activeStepIndex, orderedParts, mode, explodedOverview]);

  const activePart = orderedParts[activeStepIndex];
  const activeMotion = activePart ? motions.get(activePart.id) : undefined;
  const accentColor = mode === 'disassemble' ? '#F59E0B' : '#06B6D4';

  const viewWidth = 680 / zoom;
  const viewHeight = 420 / zoom;
  const viewX = (680 - viewWidth) / 2;
  const viewY = (420 - viewHeight) / 2;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-[#070B12] blueprint-grid aspect-[17/10.5]">
      <svg
        viewBox={`${viewX.toFixed(1)} ${viewY.toFixed(1)} ${viewWidth.toFixed(1)} ${viewHeight.toFixed(1)}`}
        className="h-full w-full select-none"
        role="img"
        aria-label={`${assemblyTitle} exploded view diagram`}
        data-testid="catalog-exploded-svg"
        data-mode={mode}
        data-step={activeStepIndex + 1}
      >
        <defs>
          <marker
            id="catalog-arrow-amber"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
          </marker>
          <marker
            id="catalog-arrow-cyan"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#06B6D4" />
          </marker>
        </defs>

        {/* Subtle reference datum crosshairs showing assembled center */}
        <g stroke="#1E293B" strokeWidth={1.1} strokeDasharray="4 5" opacity={0.85}>
          <line x1={340} y1={46} x2={340} y2={376} />
          <line x1={84} y1={220} x2={596} y2={220} />
        </g>

        {/* Dashed assembly axis trails from base seat to exploded position */}
        {parts.map((part) => {
          const isMatch = visiblePartIds.has(part.id);
          if (part.explodeDx === 0 && part.explodeDy === 0) return null;
          return (
            <line
              key={`trail-${part.id}`}
              x1={part.baseX}
              y1={part.baseY}
              x2={part.baseX + part.explodeDx}
              y2={part.baseY + part.explodeDy}
              stroke={part.id === selectedPartId ? accentColor : '#334155'}
              strokeWidth={part.id === selectedPartId ? 1.8 : 1.1}
              strokeDasharray="4 4"
              opacity={isMatch ? (part.id === selectedPartId ? 0.9 : 0.45) : 0.14}
            />
          );
        })}

        {/* Directional slide arrow for the currently active animation step */}
        {activePart && activeMotion && (activePart.explodeDx !== 0 || activePart.explodeDy !== 0) && (
          <g>
            {(() => {
              const startX =
                mode === 'disassemble'
                  ? activePart.baseX + activeMotion.arrowDx * 14
                  : activePart.baseX + activePart.explodeDx + activeMotion.arrowDx * 14;
              const startY =
                mode === 'disassemble'
                  ? activePart.baseY + activeMotion.arrowDy * 14
                  : activePart.baseY + activePart.explodeDy + activeMotion.arrowDy * 14;
              const endX =
                mode === 'disassemble'
                  ? activePart.baseX + activePart.explodeDx - activeMotion.arrowDx * 12
                  : activePart.baseX - activeMotion.arrowDx * 12;
              const endY =
                mode === 'disassemble'
                  ? activePart.baseY + activePart.explodeDy - activeMotion.arrowDy * 12
                  : activePart.baseY - activeMotion.arrowDy * 12;
              return (
                <line
                  x1={startX}
                  y1={startY}
                  x2={endX}
                  y2={endY}
                  stroke={accentColor}
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  markerEnd={
                    mode === 'disassemble'
                      ? 'url(#catalog-arrow-amber)'
                      : 'url(#catalog-arrow-cyan)'
                  }
                  opacity={0.95}
                />
              );
            })()}
          </g>
        )}

        {/* Clickable exploded mechanical parts */}
        {parts.map((part) => {
          const motion = motions.get(part.id);
          if (!motion) return null;
          const isSelected = part.id === selectedPartId;
          const isFiltered = visiblePartIds.has(part.id);
          const strokeColor = motion.isActive
            ? accentColor
            : isSelected
            ? '#67E8F9'
            : '#64748B';

          const orderIdx = orderedParts.findIndex((p) => p.id === part.id) + 1;

          return (
            <g
              key={part.id}
              data-testid={`part-node-${part.id}`}
              style={{
                transform: `translate(${motion.x}px, ${motion.y}px)`,
                transition: `transform ${transitionMs}ms cubic-bezier(0.16, 1, 0.3, 1), opacity 250ms ease`,
                opacity: isFiltered ? motion.opacity : 0.22,
                cursor: 'pointer',
              }}
              onClick={() => onSelectPart(part.id)}
              role="button"
              tabIndex={0}
              aria-label={`${part.partNo} ${language === 'bn' ? part.nameBn : part.nameEn}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectPart(part.id);
                }
              }}
            >
              {/* Soft active highlight halo */}
              {(motion.isActive || isSelected) && (
                <ellipse
                  cx={0}
                  cy={0}
                  rx={part.width / 2 + 12}
                  ry={part.height / 2 + 12}
                  fill={motion.isActive ? accentColor : '#06B6D4'}
                  fillOpacity={motion.isActive ? 0.16 : 0.08}
                  stroke={motion.isActive ? accentColor : '#22D3EE'}
                  strokeWidth={1.6}
                  strokeDasharray={motion.isActive ? '5 3' : undefined}
                />
              )}

              {renderMechanicalShape(part, motion.isActive || isSelected, strokeColor)}

              {/* Step order numbered pin on each part */}
              <g transform={`translate(${-part.width / 2 - 4}, ${-part.height / 2 - 4})`}>
                <circle
                  cx={0}
                  cy={0}
                  r={9.5}
                  fill={motion.isActive ? accentColor : '#0F172A'}
                  stroke={strokeColor}
                  strokeWidth={1.5}
                />
                <text
                  x={0}
                  y={3.4}
                  textAnchor="middle"
                  fill={motion.isActive ? '#0B0F19' : '#E2E8F0'}
                  fontSize={9.5}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={700}
                >
                  {orderIdx}
                </text>
              </g>
            </g>
          );
        })}

        {/* Leader callout lines + clickable reference label badges */}
        {parts.map((part) => {
          const motion = motions.get(part.id);
          if (!motion) return null;
          const isSelected = part.id === selectedPartId;
          const isFiltered = visiblePartIds.has(part.id);
          const strokeColor = motion.isActive
            ? accentColor
            : isSelected
            ? '#22D3EE'
            : '#475569';
          const shortTitle = (language === 'bn' ? part.nameBn : part.nameEn)
            .split('(')[0]
            .trim()
            .slice(0, 18);

          return (
            <g
              key={`callout-${part.id}`}
              style={{ opacity: isFiltered ? 1 : 0.2, cursor: 'pointer' }}
              onClick={() => onSelectPart(part.id)}
            >
              <line
                x1={motion.x}
                y1={motion.y}
                x2={part.labelX}
                y2={part.labelY}
                stroke={strokeColor}
                strokeWidth={isSelected || motion.isActive ? 1.6 : 0.9}
                opacity={isSelected || motion.isActive ? 0.92 : 0.45}
              />
              <rect
                x={part.labelX - 58}
                y={part.labelY - 14}
                width={116}
                height={28}
                rx={6}
                fill={motion.isActive ? '#171C26' : '#0B111C'}
                fillOpacity={0.94}
                stroke={strokeColor}
                strokeWidth={isSelected || motion.isActive ? 1.8 : 1}
              />
              <text
                x={part.labelX}
                y={part.labelY - 2}
                textAnchor="middle"
                fill={motion.isActive ? '#FDE68A' : isSelected ? '#67E8F9' : '#CBD5E1'}
                fontSize={8.5}
                fontFamily="JetBrains Mono, monospace"
                fontWeight={700}
              >
                {part.partNo}
              </text>
              <text
                x={part.labelX}
                y={part.labelY + 9}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize={8}
                fontFamily="Hind Siliguri, Barlow, sans-serif"
              >
                {shortTitle}
              </text>
            </g>
          );
        })}

        {/* Mode caption pinned in bottom-left */}
        <g transform="translate(14, 386)">
          <rect
            x={0}
            y={0}
            width={236}
            height={22}
            rx={6}
            fill="#0B0F19"
            fillOpacity={0.88}
            stroke={accentColor}
            strokeOpacity={0.6}
          />
          <text
            x={10}
            y={14.5}
            fill={mode === 'disassemble' ? '#FBBF24' : '#67E8F9'}
            fontSize={10}
            fontFamily="JetBrains Mono, monospace"
            fontWeight={700}
          >
            {mode === 'disassemble'
              ? 'MODE: DISASSEMBLE → OUTWARD'
              : 'MODE: ASSEMBLE ← INWARD'}
          </text>
        </g>
      </svg>
    </div>
  );
}
