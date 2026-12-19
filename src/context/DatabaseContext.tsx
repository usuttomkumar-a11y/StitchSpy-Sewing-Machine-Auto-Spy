import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  awardXp,
  exportSeedJson,
  getAllBrands,
  getAllErrorCodes,
  getAllMachines,
  importSeedJson,
  loadDatabaseState,
  mergeRemoteBootstrapIntoState,
  publishErrorCode,
  publishMachine,
  recordMissingDemand,
  recordQuizResult,
  resetDatabaseState,
  saveDatabaseState,
  submitModelRequest,
  updateRequestStatus,
} from '../data/database';
import {
  apiClient,
  HAS_EXPLICIT_API_URL,
  RemoteUser,
} from '../lib/api';
import {
  AdminErrorDraft,
  AdminMachineDraft,
  DatabaseState,
  DemandSource,
  ModelRequestItem,
  RequestStatus,
} from '../types/database';
import { ControlBoxBrand, ErrorCodeEntry } from '../types/errors';
import { MachineModel } from '../types/stitchspy';

export type SyncMode = 'live' | 'cached' | 'local';

interface DatabaseContextValue {
  state: DatabaseState;
  machines: MachineModel[];
  brands: ControlBoxBrand[];
  errorCodes: ErrorCodeEntry[];
  syncMode: SyncMode;
  cloudAvailable: boolean;
  lastSyncedAt: string | null;
  userAccount: RemoteUser | null;
  setUserAccount: (user: RemoteUser | null) => void;
  refreshFromCloud: () => Promise<boolean>;
  publishNewMachine: (draft: AdminMachineDraft) => void;
  publishNewError: (draft: AdminErrorDraft) => void;
  logMissingDemand: (query: string, source: DemandSource) => void;
  addModelRequest: (input: Omit<ModelRequestItem, 'id' | 'status' | 'createdAt'>) => void;
  setRequestStatus: (requestId: string, status: RequestStatus) => void;
  trackTimingVisit: (machineId: string) => void;
  trackErrorUnlock: (errorId: string) => void;
  trackAssemblyComplete: (assemblyKey: string) => void;
  saveQuizAttempt: (score: number, total: number, mechanicName?: string, serverCertId?: string) => void;
  setCertificateName: (name: string) => void;
  exportJson: () => string;
  importJson: (raw: string) => { ok: true; importedCount: number } | { ok: false; error: string };
  resetDemoData: () => void;
}

const DatabaseContext = createContext<DatabaseContextValue | null>(null);

function shouldAutoProbeCloudApi(): boolean {
  if (HAS_EXPLICIT_API_URL) return true;
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host.endsWith('.pages.dev');
}

export function DatabaseProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DatabaseState>(() => loadDatabaseState());
  const [syncMode, setSyncMode] = useState<SyncMode>('local');
  const [cloudAvailable, setCloudAvailable] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [userAccount, setUserAccount] = useState<RemoteUser | null>(null);

  useEffect(() => {
    saveDatabaseState(state);
  }, [state]);

  const refreshFromCloud = useCallback(async (): Promise<boolean> => {
    try {
      const versionInfo = await apiClient.getVersion();
      setCloudAvailable(true);
      setSyncMode('live');
      setLastSyncedAt(new Date().toISOString());

      // Fetch delta when remote version moved ahead, or full bootstrap on v1
      const currentVersion = state.version;
      if (versionInfo.version > currentVersion) {
        try {
          const delta = await apiClient.getDelta(currentVersion);
          setState((prev) => mergeRemoteBootstrapIntoState(prev, delta));
          return true;
        } catch {
          const bootstrap = await apiClient.getBootstrap();
          setState((prev) => mergeRemoteBootstrapIntoState(prev, bootstrap));
          return true;
        }
      }

      setState((prev) => {
        const mappedFeed = versionInfo.feed.map((f) => ({
          id: `rel-cloud-${f.version}`,
          type:
            f.entity_type === 'machine'
              ? ('machine' as const)
              : f.entity_type === 'error'
              ? ('error' as const)
              : ('seed' as const),
          title: f.summary_en,
          detail: f.summary_bn,
          version: f.version,
          createdAt: f.published_at,
        }));
        return {
          ...prev,
          version: Math.max(prev.version, versionInfo.version),
          releaseFeed: mappedFeed.length > 0 ? mappedFeed : prev.releaseFeed,
        };
      });
      return true;
    } catch {
      setCloudAvailable(false);
      setSyncMode((prev) => (prev === 'live' || lastSyncedAt ? 'cached' : 'local'));
      return false;
    }
  }, [state.version, lastSyncedAt]);

  useEffect(() => {
    if (!shouldAutoProbeCloudApi()) return;
    let active = true;
    apiClient
      .getBootstrap()
      .then((bootstrap) => {
        if (!active) return;
        setCloudAvailable(true);
        setSyncMode('live');
        setLastSyncedAt(new Date().toISOString());
        setState((prev) => mergeRemoteBootstrapIntoState(prev, bootstrap));
      })
      .catch(() => {
        if (!active) return;
        setCloudAvailable(false);
        setSyncMode('local');
      });
    return () => {
      active = false;
    };
  }, []);

  const machines = useMemo(() => getAllMachines(state), [state]);
  const brands = useMemo(() => getAllBrands(state), [state]);
  const errorCodes = useMemo(() => getAllErrorCodes(state), [state]);

  const publishNewMachine = useCallback((draft: AdminMachineDraft) => {
    setState((prev) => publishMachine(prev, draft));
  }, []);

  const publishNewError = useCallback((draft: AdminErrorDraft) => {
    setState((prev) => publishErrorCode(prev, draft));
  }, []);

  const logMissingDemand = useCallback(
    (query: string, source: DemandSource) => {
      setState((prev) => recordMissingDemand(prev, query, source));
      if (cloudAvailable) {
        if (source === 'timing') {
          apiClient.searchMachines(query).catch(() => {});
        }
      }
    },
    [cloudAvailable]
  );

  const addModelRequest = useCallback(
    (input: Omit<ModelRequestItem, 'id' | 'status' | 'createdAt'>) => {
      setState((prev) => submitModelRequest(prev, input));
    },
    []
  );

  const setRequestStatus = useCallback((requestId: string, status: RequestStatus) => {
    setState((prev) => updateRequestStatus(prev, requestId, status));
  }, []);

  const trackTimingVisit = useCallback(
    (machineId: string) => {
      setState((prev) => awardXp(prev, 'timing', machineId));
      if (cloudAvailable && userAccount) {
        apiClient
          .sendProgressEvent('timing', machineId)
          .then((res) => {
            setUserAccount((u) =>
              u ? { ...u, xp_points: res.xp_points, completed_items: res.completed_items } : u
            );
          })
          .catch(() => {});
      }
    },
    [cloudAvailable, userAccount]
  );

  const trackErrorUnlock = useCallback(
    (errorId: string) => {
      setState((prev) => awardXp(prev, 'error', errorId));
      if (cloudAvailable && userAccount) {
        apiClient
          .sendProgressEvent('error', errorId)
          .then((res) => {
            setUserAccount((u) =>
              u ? { ...u, xp_points: res.xp_points, completed_items: res.completed_items } : u
            );
          })
          .catch(() => {});
      }
    },
    [cloudAvailable, userAccount]
  );

  const trackAssemblyComplete = useCallback(
    (assemblyKey: string) => {
      setState((prev) => awardXp(prev, 'assembly', assemblyKey));
      if (cloudAvailable && userAccount) {
        apiClient
          .sendProgressEvent('assembly', assemblyKey)
          .then((res) => {
            setUserAccount((u) =>
              u ? { ...u, xp_points: res.xp_points, completed_items: res.completed_items } : u
            );
          })
          .catch(() => {});
      }
    },
    [cloudAvailable, userAccount]
  );

  const saveQuizAttempt = useCallback(
    (score: number, total: number, mechanicName?: string, serverCertId?: string) => {
      setState((prev) => {
        const next = recordQuizResult(prev, score, total, mechanicName);
        if (serverCertId && next.progress.quizPassed) {
          return {
            ...next,
            progress: {
              ...next.progress,
              certificateId: serverCertId,
            },
          };
        }
        return next;
      });
    },
    []
  );

  const setCertificateName = useCallback((name: string) => {
    setState((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        certificateName: name,
      },
    }));
  }, []);

  const exportJson = useCallback(() => exportSeedJson(state), [state]);

  const importJson = useCallback((raw: string) => {
    let outcome: { ok: true; importedCount: number } | { ok: false; error: string } = {
      ok: false,
      error: 'Import failed.',
    };
    setState((prev) => {
      const res = importSeedJson(prev, raw);
      if (res.ok) {
        outcome = { ok: true, importedCount: res.importedCount };
        return res.state;
      }
      outcome = res;
      return prev;
    });
    return outcome;
  }, []);

  const resetDemoData = useCallback(() => {
    setState(resetDatabaseState());
  }, []);

  const value = useMemo<DatabaseContextValue>(
    () => ({
      state,
      machines,
      brands,
      errorCodes,
      syncMode,
      cloudAvailable,
      lastSyncedAt,
      userAccount,
      setUserAccount,
      refreshFromCloud,
      publishNewMachine,
      publishNewError,
      logMissingDemand,
      addModelRequest,
      setRequestStatus,
      trackTimingVisit,
      trackErrorUnlock,
      trackAssemblyComplete,
      saveQuizAttempt,
      setCertificateName,
      exportJson,
      importJson,
      resetDemoData,
    }),
    [
      state,
      machines,
      brands,
      errorCodes,
      syncMode,
      cloudAvailable,
      lastSyncedAt,
      userAccount,
      refreshFromCloud,
      publishNewMachine,
      publishNewError,
      logMissingDemand,
      addModelRequest,
      setRequestStatus,
      trackTimingVisit,
      trackErrorUnlock,
      trackAssemblyComplete,
      saveQuizAttempt,
      setCertificateName,
      exportJson,
      importJson,
      resetDemoData,
    ]
  );

  return <DatabaseContext.Provider value={value}>{children}</DatabaseContext.Provider>;
}

export function useDatabase(): DatabaseContextValue {
  const ctx = useContext(DatabaseContext);
  if (!ctx) {
    throw new Error('useDatabase must be used inside DatabaseProvider');
  }
  return ctx;
}
