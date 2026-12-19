import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import {
  AssemblyMode,
  PartCategory,
  SubAssemblyId,
} from '../../../types/catalog';
import { Language, MachineModel } from '../../../types/stitchspy';
import {
  filterParts,
  getAssemblyForMachine,
  getOrderedSteps,
} from '../../../utils/catalogHelpers';
import { ExplodedViewSvg } from './ExplodedViewSvg';
import { AssemblyPlaybackBar } from './AssemblyPlaybackBar';
import { AssemblyStepCard } from './AssemblyStepCard';
import { PartDetailCard } from './PartDetailCard';
import { MediaAnimationStage } from '../../MediaAnimationStage';

interface CatalogModuleProps {
  machines: MachineModel[];
  language: Language;
  onOpenMachineTiming: (machine: MachineModel) => void;
  onCompleteAssembly?: (assemblyKey: string) => void;
}

const SUB_ASSEMBLIES: { id: SubAssemblyId; bn: string; en: string }[] = [
  { id: 'needle-bar', bn: 'নিডেল বার অ্যাসেম্বলি', en: 'Needle Bar Mechanism' },
  { id: 'hook-looper', bn: 'রোটারি হুক / লুপার', en: 'Rotary Hook / Looper' },
  { id: 'feed-dog', bn: 'ফিড ডগ অ্যাসেম্বলি', en: 'Feed Dog Mechanism' },
];

const CATEGORY_CHIPS: { id: PartCategory | 'all'; bn: string; en: string }[] = [
  { id: 'all', bn: 'সব পার্টস', en: 'All Parts' },
  { id: 'core', bn: 'মূল অংশ', en: 'Core' },
  { id: 'screw', bn: 'স্ক্রু', en: 'Screws' },
  { id: 'washer', bn: 'ওয়াশার', en: 'Washers' },
  { id: 'spring', bn: 'স্প্রিং', en: 'Springs' },
  { id: 'bushing', bn: 'বুশিং', en: 'Bushings' },
  { id: 'plate', bn: 'প্লেট', en: 'Plates' },
];

const ZOOM_STEPS = [1, 1.3, 1.65];

export function CatalogModule({
  machines,
  language,
  onOpenMachineTiming,
  onCompleteAssembly,
}: CatalogModuleProps) {
  const [selectedMachineId, setSelectedMachineId] = useState<string>(
    machines[0]?.id ?? 'juki-ddl-8700'
  );
  const [subAssemblyId, setSubAssemblyId] = useState<SubAssemblyId>('hook-looper');
  const [mode, setMode] = useState<AssemblyMode>('disassemble');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [slowMo, setSlowMo] = useState<boolean>(false);
  const [zoomIndex, setZoomIndex] = useState<number>(0);
  const [explodedOverview, setExplodedOverview] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<PartCategory | 'all'>('all');
  const [selectedPartId, setSelectedPartId] = useState<string>('');

  const selectedMachine =
    machines.find((m) => m.id === selectedMachineId) ?? machines[0];

  const assembly = useMemo(
    () => getAssemblyForMachine(selectedMachine, subAssemblyId),
    [selectedMachine, subAssemblyId]
  );

  const orderedParts = useMemo(
    () => getOrderedSteps(assembly.parts, mode),
    [assembly.parts, mode]
  );

  const filteredParts = useMemo(
    () => filterParts(orderedParts, searchQuery, categoryFilter),
    [orderedParts, searchQuery, categoryFilter]
  );

  const visiblePartIds = useMemo(
    () => new Set(filteredParts.map((p) => p.id)),
    [filteredParts]
  );

  // Sync step & selection cleanly when changing machine, sub-assembly, or mode
  useEffect(() => {
    setIsPlaying(false);
    setStepIndex(0);
    setExplodedOverview(false);
    const firstPart = orderedParts[0];
    if (firstPart) {
      setSelectedPartId(firstPart.id);
    }
  }, [selectedMachineId, subAssemblyId, mode, orderedParts]);

  // Clear part search when changing machine or assembly
  useEffect(() => {
    setSearchQuery('');
    setCategoryFilter('all');
  }, [selectedMachineId, subAssemblyId]);

  // Auto-advance playback sequence cleanly without nested setState inside updaters
  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= orderedParts.length - 1) {
      setIsPlaying(false);
      return;
    }
    const intervalMs = slowMo ? 3400 : 1900;
    const timer = window.setTimeout(() => {
      const next = stepIndex + 1;
      setStepIndex(next);
      const nextPart = orderedParts[next];
      if (nextPart) setSelectedPartId(nextPart.id);
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, slowMo, stepIndex, orderedParts]);

  // Award XP when user finishes the final step of a sub-assembly sequence
  useEffect(() => {
    if (
      onCompleteAssembly &&
      orderedParts.length > 0 &&
      stepIndex === orderedParts.length - 1
    ) {
      onCompleteAssembly(`${selectedMachine.id}:${subAssemblyId}:${mode}`);
    }
  }, [stepIndex, orderedParts.length, selectedMachine.id, subAssemblyId, mode, onCompleteAssembly]);

  const activePart = orderedParts[stepIndex] ?? assembly.parts[0];
  const selectedPart =
    assembly.parts.find((p) => p.id === selectedPartId) ?? activePart;
  const zoom = ZOOM_STEPS[zoomIndex];

  const handleSelectPart = (partId: string) => {
    setIsPlaying(false);
    setSelectedPartId(partId);
    const foundIdx = orderedParts.findIndex((p) => p.id === partId);
    if (foundIdx >= 0) {
      setStepIndex(foundIdx);
    }
  };

  const handlePrevStep = () => {
    setIsPlaying(false);
    const next = Math.max(0, stepIndex - 1);
    setStepIndex(next);
    if (orderedParts[next]) setSelectedPartId(orderedParts[next].id);
  };

  const handleNextStep = () => {
    setIsPlaying(false);
    const next = Math.min(orderedParts.length - 1, stepIndex + 1);
    setStepIndex(next);
    if (orderedParts[next]) setSelectedPartId(orderedParts[next].id);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setSlowMo(false);
    setExplodedOverview(false);
    setZoomIndex(0);
    setStepIndex(0);
    if (orderedParts[0]) setSelectedPartId(orderedParts[0].id);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
            {language === 'bn'
              ? 'ক্যাটালগ ও অ্যাসেম্বলি (Catalog & Assembly)'
              : 'Parts Catalog & Assembly Guide'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-300">
            {language === 'bn'
              ? 'মেশিন ও অংশ নির্বাচন করুন — প্রতিটি পার্টসের নম্বর, কাজ এবং ধাপে ধাপে খোলা ও লাগানোর অ্যানিমেশন দেখুন।'
              : 'Pick a machine and sub-assembly to explore official reference part numbers and step-by-step disassemble/assemble animations.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenMachineTiming(selectedMachine)}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl border border-cyan-500/50 bg-cyan-500/12 px-4 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/20 cursor-pointer sm:text-sm"
        >
          <span>
            {language === 'bn' ? 'টাইমিং ম্যাপ খুলুন' : 'Open Timing Map'}
          </span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* 1. Machine Selector Bar (all 5 starter machines, 48px+ targets) */}
      <section aria-label={language === 'bn' ? 'মেশিন নির্বাচন' : 'Select machine'}>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {machines.map((machine) => {
            const active = machine.id === selectedMachine.id;
            return (
              <button
                key={machine.id}
                type="button"
                onClick={() => setSelectedMachineId(machine.id)}
                aria-pressed={active}
                className={`flex min-h-[54px] shrink-0 flex-col items-start justify-center rounded-xl border px-4 py-2 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-cyan-400/80 bg-cyan-500/18 text-cyan-100'
                    : 'border-slate-800 bg-slate-900/65 text-slate-300 hover:border-slate-600 hover:text-slate-100'
                }`}
              >
                <span className="font-display text-sm font-bold whitespace-nowrap">
                  {machine.fullName}
                </span>
                <span className="text-[11px] text-slate-400 whitespace-nowrap">
                  {machine.category === 'overlock'
                    ? language === 'bn'
                      ? '৪-থ্রেড ওভারলক'
                      : '4-Thread Overlock'
                    : language === 'bn'
                    ? 'লকস্টিচ / প্লেইন'
                    : 'Plain Lockstitch'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Sub-Assembly Selector (3 mechanisms per machine) */}
      <section
        aria-label={language === 'bn' ? 'সাব-অ্যাসেম্বলি নির্বাচন' : 'Select sub-assembly'}
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
      >
        {SUB_ASSEMBLIES.map((sub) => {
          const active = sub.id === subAssemblyId;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSubAssemblyId(sub.id)}
              aria-pressed={active}
              className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl border px-4 py-2.5 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-amber-400/80 bg-amber-500/15 text-amber-100'
                  : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600'
              }`}
            >
              <span className="text-sm font-bold leading-snug">
                {sub[language]}
              </span>
              <span className="text-[11px] text-slate-400">
                {language === 'bn' ? sub.en : sub.bn}
              </span>
            </button>
          );
        })}
      </section>

      {/* 3. Dual-Mode Toggle + Pinned Tools Required Badge Bar */}
      <div className="glass-panel flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div
          role="group"
          aria-label={language === 'bn' ? 'অ্যানিমেশন মোড' : 'Animation mode'}
          className="grid grid-cols-2 gap-2 sm:w-auto"
        >
          <button
            type="button"
            onClick={() => setMode('disassemble')}
            aria-pressed={mode === 'disassemble'}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
              mode === 'disassemble'
                ? 'border-amber-400 bg-amber-400 text-slate-950'
                : 'border-slate-700 bg-slate-900/75 text-slate-300 hover:border-amber-500/50'
            }`}
          >
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {language === 'bn'
                ? 'খোলার নিয়ম (Disassemble)'
                : 'Disassemble'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMode('assemble')}
            aria-pressed={mode === 'assemble'}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
              mode === 'assemble'
                ? 'border-cyan-400 bg-cyan-400 text-slate-950'
                : 'border-slate-700 bg-slate-900/75 text-slate-300 hover:border-cyan-500/50'
            }`}
          >
            <ArrowDownLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {language === 'bn' ? 'লাগানোর নিয়ম (Assemble)' : 'Assemble'}
            </span>
          </button>
        </div>

        {/* Pinned Tools Required Badge Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
            <Wrench className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            <span>{language === 'bn' ? 'প্রয়োজনীয় টুলস:' : 'Tools:'}</span>
          </span>
          {assembly.tools.map((tool) => (
            <span
              key={tool}
              className="rounded-lg border border-slate-700 bg-slate-950/75 px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-200"
            >
              {tool}
            </span>
          ))}
        </div>
      </div>

      {/* 4. Lightweight Part Search & Category Filter Chip Bar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="catalog-part-search" className="sr-only">
            {language === 'bn' ? 'পার্টস খুঁজুন' : 'Search parts'}
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="catalog-part-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              language === 'bn'
                ? 'পার্টস নং বা নাম খুঁজুন...'
                : 'Filter part no. or name...'
            }
            className="min-h-[48px] w-full rounded-xl border border-slate-700/80 bg-slate-950/80 pl-10 pr-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={language === 'bn' ? 'খোঁজ মুছুন' : 'Clear search'}
              className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORY_CHIPS.map((chip) => {
            const active = categoryFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setCategoryFilter(chip.id)}
                aria-pressed={active}
                className={`min-h-[42px] shrink-0 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                    : 'border-slate-800 bg-slate-900/65 text-slate-300 hover:border-slate-600'
                }`}
              >
                {chip[language]}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Main Interactive Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-7">
          <MediaAnimationStage
            animationUrl={selectedPart?.animationUrl}
            alt={`${selectedMachine.fullName} ${assembly.title.en}`}
          >
            <ExplodedViewSvg
              assemblyTitle={`${selectedMachine.fullName} ${assembly.title.en}`}
              parts={assembly.parts}
              orderedParts={orderedParts}
              visiblePartIds={visiblePartIds}
              selectedPartId={selectedPart.id}
              activeStepIndex={stepIndex}
              mode={mode}
              explodedOverview={explodedOverview}
              zoom={zoom}
              slowMo={slowMo}
              language={language}
              onSelectPart={handleSelectPart}
            />
          </MediaAnimationStage>

          <AssemblyPlaybackBar
            mode={mode}
            stepIndex={stepIndex}
            totalSteps={orderedParts.length}
            isPlaying={isPlaying}
            slowMo={slowMo}
            zoom={zoom}
            explodedOverview={explodedOverview}
            language={language}
            onTogglePlay={() => {
              if (!isPlaying && stepIndex >= orderedParts.length - 1) {
                setStepIndex(0);
                if (orderedParts[0]) setSelectedPartId(orderedParts[0].id);
              }
              setIsPlaying((p) => !p);
            }}
            onToggleSlowMo={() => setSlowMo((s) => !s)}
            onPrevStep={handlePrevStep}
            onNextStep={handleNextStep}
            onReset={handleReset}
            onCycleZoom={() => setZoomIndex((z) => (z + 1) % ZOOM_STEPS.length)}
            onToggleExploded={() => setExplodedOverview((e) => !e)}
          />
        </div>

        <div className="space-y-4 lg:col-span-5">
          {activePart && (
            <AssemblyStepCard
              part={activePart}
              stepNumber={stepIndex + 1}
              totalSteps={orderedParts.length}
              mode={mode}
              language={language}
            />
          )}

          {selectedPart && (
            <PartDetailCard
              selectedPart={selectedPart}
              parts={filteredParts}
              orderedParts={orderedParts}
              language={language}
              onSelectPart={handleSelectPart}
            />
          )}
        </div>
      </div>
    </div>
  );
}
