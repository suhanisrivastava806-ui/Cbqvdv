import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BASE_OS_AND_APPS_GB,
  BATTERY_CAPACITY_MAH,
  createInitialThermalHistory,
  DEFAULT_PROFILES,
  INITIAL_GAMES,
  INITIAL_GAMING_CONFIG,
  INITIAL_JUNK_CATEGORIES,
  INITIAL_PROCESSES,
  INITIAL_SETTINGS,
  SYSTEM_KERNEL_RAM_MB,
  TOTAL_RAM_MB,
  TOTAL_STORAGE_GB,
} from '../data/initialState';
import {
  BrowserHardwareProbe,
  DeviceSettings,
  GameTitle,
  GamingBoostConfig,
  JunkCategory,
  MemoryProcess,
  OptimizationStepResult,
  OptimizationSummary,
  PowerProfile,
  TempUnit,
  ThermalSample,
} from '../types/optimizer';

const STORAGE_KEY = 'voltcore_optimizer_state_v1';

interface PersistedState {
  activeProfileId: string;
  profiles: PowerProfile[];
  settings: DeviceSettings;
  junkCategories: JunkCategory[];
  processes: MemoryProcess[];
  games: GameTitle[];
  gamingConfig: GamingBoostConfig;
  batteryLevelPct: number;
  tempUnit: TempUnit;
  darkMode: boolean;
  lastOptimization: OptimizationSummary | null;
}

function loadPersistedState(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

export function formatTemp(celsius: number, unit: TempUnit): string {
  if (unit === 'F') {
    return `${((celsius * 9) / 5 + 32).toFixed(1)}°F`;
  }
  return `${celsius.toFixed(1)}°C`;
}

export function formatSize(mb: number): string {
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)} GB`;
  }
  return `${Math.round(mb)} MB`;
}

export function formatRuntime(minutes: number): string {
  const clamped = Math.max(30, Math.round(minutes));
  const hrs = Math.floor(clamped / 60);
  const mins = clamped % 60;
  return `${hrs}h ${mins}m`;
}

export function useOptimizerStore() {
  const saved = useMemo(() => loadPersistedState(), []);

  const [darkMode, setDarkMode] = useState<boolean>(saved.darkMode ?? false);
  const [tempUnit, setTempUnit] = useState<TempUnit>(saved.tempUnit ?? 'C');
  const [profiles, setProfiles] = useState<PowerProfile[]>(
    saved.profiles && saved.profiles.length > 0 ? saved.profiles : DEFAULT_PROFILES
  );
  const [activeProfileId, setActiveProfileId] = useState<string>(
    saved.activeProfileId ?? 'balanced'
  );
  const [settings, setSettings] = useState<DeviceSettings>(
    saved.settings ?? INITIAL_SETTINGS
  );
  const [junkCategories, setJunkCategories] = useState<JunkCategory[]>(
    saved.junkCategories ?? INITIAL_JUNK_CATEGORIES
  );
  const [processes, setProcesses] = useState<MemoryProcess[]>(
    saved.processes ?? INITIAL_PROCESSES
  );
  const [games, setGames] = useState<GameTitle[]>(saved.games ?? INITIAL_GAMES);
  const [gamingConfig, setGamingConfig] = useState<GamingBoostConfig>(
    saved.gamingConfig ?? INITIAL_GAMING_CONFIG
  );
  const [batteryLevelPct, setBatteryLevelPct] = useState<number>(
    saved.batteryLevelPct ?? 74
  );
  const [lastOptimization, setLastOptimization] = useState<OptimizationSummary | null>(
    saved.lastOptimization ?? null
  );

  // Live thermal & sensor simulation state
  const [thermalHistory, setThermalHistory] = useState<ThermalSample[]>(() =>
    createInitialThermalHistory()
  );
  const [stressTestActive, setStressTestActive] = useState(false);
  const [coolingActive, setCoolingActive] = useState(false);
  const coolingTicksRef = useRef(0);

  // Interactive operation feedback states
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationSteps, setOptimizationSteps] = useState<OptimizationStepResult[]>([]);
  const [isScanningStorage, setIsScanningStorage] = useState(false);
  const [isCleaningStorage, setIsCleaningStorage] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Real browser hardware signals (where supported)
  const [hardwareProbe, setHardwareProbe] = useState<BrowserHardwareProbe>({
    batterySupported: false,
    batteryLevelPct: null,
    batteryCharging: null,
    deviceMemoryGb: null,
    cpuCores: null,
    storageQuotaGb: null,
    storageUsedGb: null,
  });

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Persist to localStorage
  useEffect(() => {
    const payload: PersistedState = {
      activeProfileId,
      profiles,
      settings,
      junkCategories,
      processes,
      games,
      gamingConfig,
      batteryLevelPct,
      tempUnit,
      darkMode,
      lastOptimization,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    activeProfileId,
    profiles,
    settings,
    junkCategories,
    processes,
    games,
    gamingConfig,
    batteryLevelPct,
    tempUnit,
    darkMode,
    lastOptimization,
  ]);

  // Probe real browser APIs once on mount
  useEffect(() => {
    let mounted = true;
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      getBattery?: () => Promise<{
        level: number;
        charging: boolean;
        addEventListener?: (evt: string, fn: () => void) => void;
      }>;
    };

    const probe: BrowserHardwareProbe = {
      batterySupported: typeof nav.getBattery === 'function',
      batteryLevelPct: null,
      batteryCharging: null,
      deviceMemoryGb: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null,
      cpuCores: typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : null,
      storageQuotaGb: null,
      storageUsedGb: null,
    };

    const run = async () => {
      if (nav.getBattery) {
        try {
          const bat = await nav.getBattery();
          probe.batteryLevelPct = Math.round(bat.level * 100);
          probe.batteryCharging = bat.charging;
        } catch {
          // Ignore blocked battery API
        }
      }
      if (navigator.storage && navigator.storage.estimate) {
        try {
          const est = await navigator.storage.estimate();
          if (est.quota) probe.storageQuotaGb = Number((est.quota / 1e9).toFixed(1));
          if (est.usage) probe.storageUsedGb = Number((est.usage / 1e9).toFixed(2));
        } catch {
          // Ignore blocked storage estimate
        }
      }
      if (mounted) setHardwareProbe(probe);
    };

    run();
    return () => {
      mounted = false;
    };
  }, []);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? profiles[0],
    [profiles, activeProfileId]
  );

  // Derived metrics
  const activeProcesses = useMemo(
    () => processes.filter((p) => !p.hibernated),
    [processes]
  );

  const usedRamMb = useMemo(() => {
    const appRam = activeProcesses.reduce((sum, p) => sum + p.ramMb, 0);
    return Math.min(TOTAL_RAM_MB - 512, SYSTEM_KERNEL_RAM_MB + appRam);
  }, [activeProcesses]);

  const freeRamMb = TOTAL_RAM_MB - usedRamMb;
  const ramUsagePct = Math.round((usedRamMb / TOTAL_RAM_MB) * 100);

  const totalJunkMb = useMemo(
    () => junkCategories.reduce((sum, c) => sum + c.sizeMb, 0),
    [junkCategories]
  );

  const selectedJunkMb = useMemo(
    () => junkCategories.filter((c) => c.selected).reduce((sum, c) => sum + c.sizeMb, 0),
    [junkCategories]
  );

  const usedStorageGb = useMemo(
    () => Number((BASE_OS_AND_APPS_GB + totalJunkMb / 1024).toFixed(2)),
    [totalJunkMb]
  );

  const freeStorageGb = Number((TOTAL_STORAGE_GB - usedStorageGb).toFixed(2));
  const storageUsagePct = Math.round((usedStorageGb / TOTAL_STORAGE_GB) * 100);

  // Power & Battery Runtime Physics Model
  const estimatedPowerDrawW = useMemo(() => {
    let watts = 1.45; // Base display + modem idle
    watts += (settings.brightnessPct / 100) * 1.15;
    watts += settings.refreshRate === 120 ? 0.65 : settings.refreshRate === 90 ? 0.35 : 0.08;
    watts +=
      settings.networkMode === '5g-standalone'
        ? 0.55
        : settings.networkMode === '5g-auto'
        ? 0.28
        : 0.12;
    watts +=
      settings.backgroundSync === 'unrestricted'
        ? 0.42
        : settings.backgroundSync === 'adaptive'
        ? 0.18
        : 0.04;
    watts += settings.alwaysOnDisplay ? 0.18 : 0;
    watts += settings.locationAccuracy === 'high' ? 0.26 : settings.locationAccuracy === 'balanced' ? 0.12 : 0.03;
    watts += settings.cpuGovernor === 'performance' ? 0.58 : settings.cpuGovernor === 'schedutil' ? 0.25 : 0.05;

    const bgCpu = activeProcesses.reduce((acc, p) => acc + p.cpuPct, 0);
    watts += bgCpu * 0.025;

    if (gamingConfig.sessionActive) {
      watts += gamingConfig.gpuPriority ? 2.85 : 2.15;
    }
    if (stressTestActive) {
      watts += 3.1;
    }
    if (coolingActive) {
      watts = Math.max(1.3, watts * 0.62);
    }

    // Apply active profile clock ceiling influence
    const clockScale = 0.72 + (activeProfile.cpuClockCapPct / 100) * 0.28;
    return Number((watts * clockScale).toFixed(2));
  }, [settings, activeProcesses, gamingConfig, stressTestActive, coolingActive, activeProfile]);

  const estimatedRemainingMinutes = useMemo(() => {
    // 5000 mAh * 3.88V = 19.4 Wh total battery capacity
    const totalWh = (BATTERY_CAPACITY_MAH * 3.88) / 1000;
    const remainingWh = totalWh * (batteryLevelPct / 100);
    // Screen-on + mixed standby duty factor (~0.38 active duty)
    const effectiveAvgW = estimatedPowerDrawW * 0.42;
    return Math.round((remainingWh / effectiveAvgW) * 60);
  }, [batteryLevelPct, estimatedPowerDrawW]);

  // Real-time Thermal Tick Engine (every 1.4s)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setThermalHistory((prev) => {
        const last = prev[prev.length - 1];
        const bgCpuSum = activeProcesses.reduce((s, p) => s + p.cpuPct, 0);

        // Target equilibrium temperatures based on power draw, CPU load, and cooling
        let targetBattery = 29.8 + estimatedPowerDrawW * 1.65 + bgCpuSum * 0.06;
        let targetSoc = 32.4 + estimatedPowerDrawW * 2.35 + bgCpuSum * 0.11;
        let targetGpu = 31.2 + estimatedPowerDrawW * 1.95;

        if (gamingConfig.sessionActive) {
          targetSoc += gamingConfig.thermalFramePacing ? 3.1 : 5.4;
          targetGpu += gamingConfig.gpuPriority ? 4.8 : 3.2;
          targetBattery += 2.2;
        }

        if (stressTestActive) {
          targetSoc += 6.2;
          targetGpu += 5.1;
          targetBattery += 3.4;
        }

        if (coolingActive) {
          coolingTicksRef.current += 1;
          targetBattery -= 4.2;
          targetSoc -= 6.0;
          targetGpu -= 5.2;
          if (coolingTicksRef.current >= 10) {
            setCoolingActive(false);
            coolingTicksRef.current = 0;
          }
        }

        // Respect thermal ceiling gently via throttling
        const ceiling = activeProfile.thermalCeilingC;
        if (targetSoc > ceiling + 2) {
          targetSoc = ceiling + 1.4;
        }

        const jitter = () => (Math.random() - 0.5) * 0.35;
        const lerp = (curr: number, tgt: number, alpha: number) =>
          Number((curr + (tgt - curr) * alpha + jitter()).toFixed(1));

        const nextBattery = Math.max(26, Math.min(48, lerp(last.batteryTempC, targetBattery, 0.22)));
        const nextSoc = Math.max(28, Math.min(54, lerp(last.socTempC, targetSoc, 0.26)));
        const nextGpu = Math.max(27, Math.min(51, lerp(last.gpuTempC, targetGpu, 0.24)));
        const nextCharger = Math.max(
          25,
          Math.min(44, lerp(last.chargerTempC, nextBattery - 1.4, 0.2))
        );

        const now = Date.now();
        const label = new Date(now).toLocaleTimeString([], {
          minute: '2-digit',
          second: '2-digit',
        });

        const nextSample: ThermalSample = {
          timestamp: now,
          label,
          batteryTempC: nextBattery,
          socTempC: nextSoc,
          gpuTempC: nextGpu,
          chargerTempC: nextCharger,
          powerDrawW: estimatedPowerDrawW,
        };

        return [...prev.slice(-29), nextSample];
      });
    }, 1400);

    return () => window.clearInterval(timer);
  }, [
    activeProcesses,
    estimatedPowerDrawW,
    gamingConfig,
    stressTestActive,
    coolingActive,
    activeProfile,
  ]);

  const currentThermal = thermalHistory[thermalHistory.length - 1];

  const notify = useCallback((msg: string) => {
    setStatusBanner(msg);
    window.setTimeout(() => {
      setStatusBanner((curr) => (curr === msg ? null : curr));
    }, 4500);
  }, []);

  // Activate Power Profile (syncs device settings)
  const activateProfile = useCallback(
    (profileId: string) => {
      const target = profiles.find((p) => p.id === profileId);
      if (!target) return;
      setActiveProfileId(profileId);
      setSettings((prev) => ({
        ...prev,
        refreshRate: target.refreshRate,
        brightnessPct: Math.min(prev.brightnessPct, target.brightnessCapPct),
        backgroundSync: target.backgroundSync,
        networkMode: target.networkMode,
        hapticsEnabled: target.hapticsEnabled,
        locationAccuracy: target.locationAccuracy,
        cpuGovernor:
          target.cpuClockCapPct <= 70
            ? 'powersave'
            : target.cpuClockCapPct >= 95
            ? 'performance'
            : 'schedutil',
      }));
      notify(`Power profile switched to ${target.name}`);
    },
    [profiles, notify]
  );

  // Create or Update Custom Power Profile
  const saveCustomProfile = useCallback(
    (profileData: Omit<PowerProfile, 'isBuiltIn'>) => {
      setProfiles((prev) => {
        const exists = prev.some((p) => p.id === profileData.id);
        if (exists) {
          return prev.map((p) =>
            p.id === profileData.id ? { ...profileData, isBuiltIn: p.isBuiltIn } : p
          );
        }
        return [...prev, { ...profileData, isBuiltIn: false }];
      });
      notify(`Saved custom profile "${profileData.name}"`);
    },
    [notify]
  );

  const deleteCustomProfile = useCallback(
    (profileId: string) => {
      setProfiles((prev) => prev.filter((p) => p.id !== profileId || p.isBuiltIn));
      if (activeProfileId === profileId) {
        setActiveProfileId('balanced');
      }
      notify('Custom power profile removed');
    },
    [activeProfileId, notify]
  );

  // Update individual device setting
  const updateSetting = useCallback(
    <K extends keyof DeviceSettings>(key: K, value: DeviceSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  // Storage Cleaner actions
  const toggleJunkCategory = useCallback((id: string) => {
    setJunkCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, selected: !c.selected } : c))
    );
  }, []);

  const scanStorage = useCallback(() => {
    setIsScanningStorage(true);
    window.setTimeout(() => {
      setJunkCategories((prev) =>
        prev.map((c) => {
          if (c.sizeMb > 40) return c;
          // Refresh small realistic residual cache amounts if previously cleaned
          const bump =
            c.id === 'app-cache'
              ? 340
              : c.id === 'media-thumbs'
              ? 128
              : c.id === 'system-logs'
              ? 64
              : 0;
          return bump > 0
            ? { ...c, sizeMb: c.sizeMb + bump, fileCount: c.fileCount + Math.round(bump * 2.4), selected: true }
            : c;
        })
      );
      setIsScanningStorage(false);
      notify('Storage scan complete');
    }, 650);
  }, [notify]);

  const cleanSelectedStorage = useCallback(() => {
    const toClean = junkCategories.filter((c) => c.selected && c.sizeMb > 0);
    if (toClean.length === 0) return;
    const totalFreed = toClean.reduce((s, c) => s + c.sizeMb, 0);
    setIsCleaningStorage(true);
    window.setTimeout(() => {
      const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setJunkCategories((prev) =>
        prev.map((c) =>
          c.selected ? { ...c, sizeMb: 0, fileCount: 0, lastCleanedAt: nowLabel } : c
        )
      );
      setIsCleaningStorage(false);
      notify(`Reclaimed ${formatSize(totalFreed)} of unnecessary files`);
    }, 550);
  }, [junkCategories, notify]);

  // Memory Management actions
  const toggleProcessProtection = useCallback((id: string) => {
    setProcesses((prev) =>
      prev.map((p) => (p.id === id ? { ...p, protected: !p.protected } : p))
    );
  }, []);

  const hibernateProcess = useCallback(
    (id: string) => {
      const target = processes.find((p) => p.id === id);
      if (!target || target.protected) return;
      setProcesses((prev) =>
        prev.map((p) => (p.id === id ? { ...p, hibernated: !p.hibernated } : p))
      );
      notify(
        target.hibernated
          ? `Resumed ${target.name}`
          : `Hibernated ${target.name} (${target.ramMb} MB freed)`
      );
    },
    [processes, notify]
  );

  const trimMemory = useCallback(() => {
    const trimmable = processes.filter((p) => !p.protected && !p.hibernated);
    if (trimmable.length === 0) {
      notify('Memory is already trimmed — only protected apps remain active');
      return 0;
    }
    const freed = trimmable.reduce((s, p) => s + p.ramMb, 0);
    setProcesses((prev) =>
      prev.map((p) => (!p.protected && !p.hibernated ? { ...p, hibernated: true } : p))
    );
    notify(`Freed ${formatSize(freed)} RAM across ${trimmable.length} background processes`);
    return freed;
  }, [processes, notify]);

  // Cooling & Stress Test actions
  const triggerCoolDown = useCallback(() => {
    setStressTestActive(false);
    setGamingConfig((prev) => ({ ...prev, sessionActive: false }));
    coolingTicksRef.current = 0;
    setCoolingActive(true);
    setSettings((prev) => ({
      ...prev,
      cpuGovernor: 'powersave',
      backgroundSync: 'restricted',
      brightnessPct: Math.min(prev.brightnessPct, 65),
    }));
    notify('Active thermal cool-down started: background wake locks suspended');
  }, [notify]);

  // Gaming Boost actions
  const toggleGamingOption = useCallback(
    (
      key: keyof Pick<
        GamingBoostConfig,
        | 'gpuPriority'
        | 'touchSampling360Hz'
        | 'networkQos'
        | 'blockNotifications'
        | 'backgroundFreeze'
        | 'thermalFramePacing'
      >
    ) => {
      setGamingConfig((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const selectGame = useCallback((gameId: string) => {
    setGamingConfig((prev) => ({ ...prev, activeGameId: gameId }));
  }, []);

  const toggleGameBoost = useCallback((gameId: string) => {
    setGames((prev) =>
      prev.map((g) => (g.id === gameId ? { ...g, boostEnabled: !g.boostEnabled } : g))
    );
  }, []);

  const toggleGameSession = useCallback(() => {
    setGamingConfig((prev) => {
      const next = !prev.sessionActive;
      if (next && prev.backgroundFreeze) {
        setProcesses((procs) =>
          procs.map((p) => (!p.protected ? { ...p, hibernated: true } : p))
        );
      }
      return { ...prev, sessionActive: next };
    });
  }, []);

  // Recompute game telemetry projections when gaming config changes
  const activeGame = useMemo(() => {
    const base = games.find((g) => g.id === gamingConfig.activeGameId) ?? games[0];
    let boostCount = 0;
    if (gamingConfig.gpuPriority) boostCount++;
    if (gamingConfig.touchSampling360Hz) boostCount++;
    if (gamingConfig.networkQos) boostCount++;
    if (gamingConfig.backgroundFreeze) boostCount++;
    if (gamingConfig.thermalFramePacing) boostCount++;

    const fpsRatio = base.boostEnabled ? 0.85 + boostCount * 0.03 : 0.78;
    const projectedFps = Math.min(base.targetFps, Math.round(base.targetFps * fpsRatio));
    const frameTimeMs = Number((1000 / Math.max(30, projectedFps)).toFixed(1));
    const gpuLoadPct = Math.min(98, Math.round(base.gpuLoadPct + (gamingConfig.gpuPriority ? 6 : -4)));

    return {
      ...base,
      currentFps: projectedFps,
      frameTimeMs,
      gpuLoadPct,
    };
  }, [games, gamingConfig]);

  // ONE-TAP OPTIMIZATION ORCHESTRATOR
  const runOneTapOptimization = useCallback(() => {
    if (isOptimizing) return;
    setIsOptimizing(true);

    const beforeRuntime = estimatedRemainingMinutes;
    const beforeTemp = currentThermal.socTempC;

    const steps: OptimizationStepResult[] = [
      {
        id: 'settings',
        label: 'Tuning battery & display parameters',
        detail: 'Balancing refresh rate, background sync, and governor',
        completed: false,
      },
      {
        id: 'storage',
        label: 'Clearing residual caches & junk files',
        detail: `Targeting ${formatSize(selectedJunkMb)} across selected categories`,
        completed: false,
      },
      {
        id: 'memory',
        label: 'Trimming background RAM processes',
        detail: `Releasing idle memory while keeping protected apps active`,
        completed: false,
      },
      {
        id: 'thermal',
        label: 'Stabilizing thermal envelope',
        detail: 'Reducing wake-lock load on SoC and battery cell',
        completed: false,
      },
    ];
    setOptimizationSteps(steps);

    window.setTimeout(() => {
      setSettings((prev) => ({
        ...prev,
        adaptiveBrightness: true,
        brightnessPct: Math.min(prev.brightnessPct, 75),
        refreshRate: prev.refreshRate === 120 ? 90 : prev.refreshRate,
        networkMode: prev.networkMode === '5g-standalone' ? '5g-auto' : prev.networkMode,
        backgroundSync: prev.backgroundSync === 'unrestricted' ? 'adaptive' : prev.backgroundSync,
        locationAccuracy: prev.locationAccuracy === 'high' ? 'balanced' : prev.locationAccuracy,
        alwaysOnDisplay: false,
        cpuGovernor: 'schedutil',
        screenTimeoutSec: 30,
      }));
      setOptimizationSteps((curr) =>
        curr.map((s) => (s.id === 'settings' ? { ...s, completed: true } : s))
      );
    }, 320);

    let freedStorageMb = 0;
    window.setTimeout(() => {
      freedStorageMb = junkCategories
        .filter((c) => c.selected && c.sizeMb > 0)
        .reduce((s, c) => s + c.sizeMb, 0);
      const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setJunkCategories((prev) =>
        prev.map((c) =>
          c.selected ? { ...c, sizeMb: 0, fileCount: 0, lastCleanedAt: nowLabel } : c
        )
      );
      setOptimizationSteps((curr) =>
        curr.map((s) =>
          s.id === 'storage'
            ? {
                ...s,
                completed: true,
                detail: freedStorageMb > 0 ? `Freed ${formatSize(freedStorageMb)}` : 'Storage already clean',
              }
            : s
        )
      );
    }, 680);

    let freedRamMb = 0;
    let hibernatedApps = 0;
    window.setTimeout(() => {
      const trimmable = processes.filter((p) => !p.protected && !p.hibernated);
      freedRamMb = trimmable.reduce((s, p) => s + p.ramMb, 0);
      hibernatedApps = trimmable.length;
      setProcesses((prev) =>
        prev.map((p) => (!p.protected && !p.hibernated ? { ...p, hibernated: true } : p))
      );
      setOptimizationSteps((curr) =>
        curr.map((s) =>
          s.id === 'memory'
            ? {
                ...s,
                completed: true,
                detail:
                  freedRamMb > 0
                    ? `Released ${formatSize(freedRamMb)} (${hibernatedApps} apps)`
                    : 'RAM already optimized',
              }
            : s
        )
      );
    }, 1020);

    window.setTimeout(() => {
      setStressTestActive(false);
      coolingTicksRef.current = 0;
      setCoolingActive(true);
      setOptimizationSteps((curr) =>
        curr.map((s) => (s.id === 'thermal' ? { ...s, completed: true } : s))
      );

      const estimatedNewDraw = 2.05;
      const totalWh = (BATTERY_CAPACITY_MAH * 3.88) / 1000;
      const newMinutes = Math.round(((totalWh * (batteryLevelPct / 100)) / (estimatedNewDraw * 0.42)) * 60);
      const gainedMinutes = Math.max(25, newMinutes - beforeRuntime);
      const dropC = Number(Math.max(1.4, beforeTemp - 35.8).toFixed(1));

      setLastOptimization({
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        freedStorageMb,
        freedRamMb,
        hibernatedApps,
        batteryGainMinutes: gainedMinutes,
        tempDropC: dropC,
      });

      setIsOptimizing(false);
      notify('One-tap optimization completed');
    }, 1360);
  }, [
    isOptimizing,
    estimatedRemainingMinutes,
    currentThermal.socTempC,
    selectedJunkMb,
    junkCategories,
    processes,
    batteryLevelPct,
    notify,
  ]);

  const resetDemoData = useCallback(() => {
    setSettings(INITIAL_SETTINGS);
    setJunkCategories(INITIAL_JUNK_CATEGORIES);
    setProcesses(INITIAL_PROCESSES);
    setGames(INITIAL_GAMES);
    setGamingConfig(INITIAL_GAMING_CONFIG);
    setActiveProfileId('balanced');
    setProfiles(DEFAULT_PROFILES);
    setStressTestActive(false);
    setCoolingActive(false);
    setLastOptimization(null);
    setOptimizationSteps([]);
    notify('Device telemetry and demo cache restored');
  }, [notify]);

  return {
    darkMode,
    setDarkMode,
    tempUnit,
    setTempUnit,
    profiles,
    activeProfile,
    activeProfileId,
    activateProfile,
    saveCustomProfile,
    deleteCustomProfile,
    settings,
    updateSetting,
    junkCategories,
    toggleJunkCategory,
    scanStorage,
    cleanSelectedStorage,
    isScanningStorage,
    isCleaningStorage,
    totalJunkMb,
    selectedJunkMb,
    usedStorageGb,
    freeStorageGb,
    storageUsagePct,
    processes,
    activeProcesses,
    usedRamMb,
    freeRamMb,
    ramUsagePct,
    toggleProcessProtection,
    hibernateProcess,
    trimMemory,
    games,
    activeGame,
    gamingConfig,
    toggleGamingOption,
    selectGame,
    toggleGameBoost,
    toggleGameSession,
    thermalHistory,
    currentThermal,
    stressTestActive,
    setStressTestActive,
    coolingActive,
    triggerCoolDown,
    batteryLevelPct,
    setBatteryLevelPct,
    estimatedPowerDrawW,
    estimatedRemainingMinutes,
    isOptimizing,
    optimizationSteps,
    lastOptimization,
    runOneTapOptimization,
    statusBanner,
    hardwareProbe,
    resetDemoData,
  };
}
