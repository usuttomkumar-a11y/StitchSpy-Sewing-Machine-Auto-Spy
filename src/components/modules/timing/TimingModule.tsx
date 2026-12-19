import React, { useState } from 'react';
import {
  HotspotId,
  Language,
  MachineModel,
  TimingDeviationMode,
} from '../../../types/stitchspy';
import { ModelSearchBar } from './ModelSearchBar';
import { MachineSchematic } from './MachineSchematic';
import { TimingSimulationPlayer } from './TimingSimulationPlayer';
import { MeasurementCard } from './MeasurementCard';
import { WrongTimingCard } from './WrongTimingCard';
import { TRANSLATIONS } from '../../../i18n/translations';

interface TimingModuleProps {
  machines: MachineModel[];
  selectedMachine: MachineModel;
  onSelectMachine: (machine: MachineModel) => void;
  onTrackVisit?: (machineId: string) => void;
  onUnmatchedQuery?: (query: string) => void;
  language: Language;
}

export const TimingModule: React.FC<TimingModuleProps> = ({
  machines,
  selectedMachine,
  onSelectMachine,
  onTrackVisit,
  onUnmatchedQuery,
  language,
}) => {
  const [activeHotspot, setActiveHotspot] = useState<HotspotId>('hook-looper');
  const [deviationMode, setDeviationMode] = useState<TimingDeviationMode>('optimal');
  const tm = TRANSLATIONS[language].measurement;

  const handleSelectMachine = (machine: MachineModel) => {
    onSelectMachine(machine);
    setDeviationMode('optimal');
  };

  const handleSelectHotspot = (hotspot: HotspotId) => {
    setActiveHotspot(hotspot);
    onTrackVisit?.(selectedMachine.id);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Model-First Search */}
      <ModelSearchBar
        machines={machines}
        selectedMachine={selectedMachine}
        onSelectMachine={handleSelectMachine}
        onUnmatchedQuery={onUnmatchedQuery}
        language={language}
      />

      {/* Selected Machine Headline Strip (clean unboxed metadata) */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
            {selectedMachine.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            {selectedMachine.typeLabel[language]}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 sm:text-sm">
          <span>
            {tm.needleSystem}:{' '}
            <strong className="font-mono font-semibold text-slate-200">
              {selectedMachine.needleSystem}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {tm.maxSpeed}:{' '}
            <strong className="font-mono font-semibold tabular-nums text-slate-200">
              {selectedMachine.maxSpeedRpm} RPM
            </strong>
          </span>
        </div>
      </div>

      {/* Desktop 2-column engineering workbench / Mobile vertical stack */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left/Primary Interactive Visual Stage */}
        <div className="space-y-5 lg:col-span-7">
          <MachineSchematic
            machine={selectedMachine}
            activeHotspot={activeHotspot}
            onSelectHotspot={handleSelectHotspot}
            language={language}
          />
          <TimingSimulationPlayer
            machine={selectedMachine}
            activeHotspot={activeHotspot}
            deviationMode={deviationMode}
            language={language}
          />
        </div>

        {/* Right/Secondary Specs & Wrong Timing Comparison */}
        <div className="space-y-5 lg:col-span-5">
          <MeasurementCard
            machine={selectedMachine}
            activeHotspot={activeHotspot}
            language={language}
          />
          <WrongTimingCard
            machine={selectedMachine}
            activeHotspot={activeHotspot}
            deviationMode={deviationMode}
            onChangeDeviation={setDeviationMode}
            language={language}
          />
        </div>
      </div>
    </div>
  );
};
