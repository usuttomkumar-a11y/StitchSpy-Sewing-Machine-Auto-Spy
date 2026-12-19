/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { OfflineBanner } from './components/OfflineBanner';
import { TimingModule } from './components/modules/timing/TimingModule';
import { ErrorSolverModule } from './components/modules/errors/ErrorSolverModule';
import { CatalogModule } from './components/modules/catalog/CatalogModule';
import { LearnAdminModule } from './components/modules/learn/LearnAdminModule';
import { CertificateVerifyModal } from './components/modules/learn/CertificateVerifyModal';
import { DatabaseProvider, useDatabase } from './context/DatabaseContext';
import { DEFAULT_MACHINE_ID } from './data/machines';
import { Language, MachineModel, TabId } from './types/stitchspy';

function StitchSpyApp() {
  const {
    machines,
    syncMode,
    logMissingDemand,
    trackTimingVisit,
    trackAssemblyComplete,
  } = useDatabase();
  const [language, setLanguage] = useState<Language>('bn');
  const [activeTab, setActiveTab] = useState<TabId>('timing');
  const [selectedMachineId, setSelectedMachineId] = useState<string>(DEFAULT_MACHINE_ID);
  const [verifyCertId, setVerifyCertId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const param = new URLSearchParams(window.location.search).get('verify');
    return param && /^SS-[0-9]{8}-[A-Z0-9]{6}$/i.test(param.trim()) ? param.trim().toUpperCase() : null;
  });

  const selectedMachine =
    machines.find((m) => m.id === selectedMachineId) ?? machines[0];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const handleSelectMachine = (machine: MachineModel) => {
    setSelectedMachineId(machine.id);
    trackTimingVisit(machine.id);
  };

  const handleOpenMachineTiming = (machine: MachineModel) => {
    setSelectedMachineId(machine.id);
    trackTimingVisit(machine.id);
    setActiveTab('timing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        language={language}
        onToggleLanguage={() => setLanguage((prev) => (prev === 'bn' ? 'en' : 'bn'))}
        syncMode={syncMode}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-5 sm:px-6 md:pb-10 md:pt-6">
        {activeTab === 'timing' && (
          <TimingModule
            machines={machines}
            selectedMachine={selectedMachine}
            onSelectMachine={handleSelectMachine}
            onTrackVisit={trackTimingVisit}
            onUnmatchedQuery={(q) => logMissingDemand(q, 'timing')}
            language={language}
          />
        )}

        {activeTab === 'errors' && <ErrorSolverModule language={language} />}

        {activeTab === 'catalog' && (
          <CatalogModule
            machines={machines}
            language={language}
            onOpenMachineTiming={handleOpenMachineTiming}
            onCompleteAssembly={trackAssemblyComplete}
          />
        )}

        {activeTab === 'learn' && <LearnAdminModule language={language} />}
      </main>

      <OfflineBanner language={language} />

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        language={language}
      />

      {verifyCertId && (
        <CertificateVerifyModal
          certId={verifyCertId}
          language={language}
          onClose={() => {
            setVerifyCertId(null);
            if (window.location.search.includes('verify=')) {
              const url = new URL(window.location.href);
              url.searchParams.delete('verify');
              window.history.replaceState({}, '', url.pathname + url.search + url.hash);
            }
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <DatabaseProvider>
      <StitchSpyApp />
    </DatabaseProvider>
  );
}
