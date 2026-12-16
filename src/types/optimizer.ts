export type NavSection =
  | 'overview'
  | 'storage-ram'
  | 'thermal-battery'
  | 'gaming'
  | 'profiles';

export type TempUnit = 'C' | 'F';

export type RefreshRate = 60 | 90 | 120;

export type CpuGovernor = 'powersave' | 'schedutil' | 'performance';

export type BackgroundSyncPolicy = 'restricted' | 'adaptive' | 'unrestricted';

export type NetworkMode = '4g-lte' | '5g-auto' | '5g-standalone';

export interface PowerProfile {
  id: string;
  name: string;
  description: string;
  isBuiltIn: boolean;
  cpuClockCapPct: number; // 45 - 100
  refreshRate: RefreshRate;
  thermalCeilingC: number; // 37 - 45
  brightnessCapPct: number; // 40 - 100
  backgroundSync: BackgroundSyncPolicy;
  networkMode: NetworkMode;
  hapticsEnabled: boolean;
  locationAccuracy: 'battery-saving' | 'balanced' | 'high';
}

export interface DeviceSettings {
  refreshRate: RefreshRate;
  brightnessPct: number;
  adaptiveBrightness: boolean;
  networkMode: NetworkMode;
  backgroundSync: BackgroundSyncPolicy;
  locationAccuracy: 'battery-saving' | 'balanced' | 'high';
  hapticsEnabled: boolean;
  alwaysOnDisplay: boolean;
  cpuGovernor: CpuGovernor;
  screenTimeoutSec: 15 | 30 | 60 | 120;
}

export interface JunkCategory {
  id: string;
  name: string;
  description: string;
  sizeMb: number;
  fileCount: number;
  selected: boolean;
  safeToClean: boolean;
  lastCleanedAt: string | null;
}

export interface MemoryProcess {
  id: string;
  name: string;
  packageName: string;
  category: 'Social' | 'Media' | 'Navigation' | 'System' | 'Utility' | 'Game';
  ramMb: number;
  cpuPct: number;
  batteryDrainPerHrPct: number;
  protected: boolean;
  hibernated: boolean;
}

export interface GameTitle {
  id: string;
  title: string;
  genre: string;
  targetFps: 60 | 90 | 120;
  currentFps: number;
  frameTimeMs: number;
  gpuLoadPct: number;
  storageGb: number;
  boostEnabled: boolean;
}

export interface GamingBoostConfig {
  gpuPriority: boolean;
  touchSampling360Hz: boolean;
  networkQos: boolean;
  blockNotifications: boolean;
  backgroundFreeze: boolean;
  thermalFramePacing: boolean;
  activeGameId: string | null;
  sessionActive: boolean;
}

export interface ThermalSample {
  timestamp: number;
  label: string;
  batteryTempC: number;
  socTempC: number;
  gpuTempC: number;
  chargerTempC: number;
  powerDrawW: number;
}

export interface OptimizationStepResult {
  id: string;
  label: string;
  detail: string;
  completed: boolean;
}

export interface OptimizationSummary {
  timestamp: string;
  freedStorageMb: number;
  freedRamMb: number;
  hibernatedApps: number;
  batteryGainMinutes: number;
  tempDropC: number;
}

export interface BrowserHardwareProbe {
  batterySupported: boolean;
  batteryLevelPct: number | null;
  batteryCharging: boolean | null;
  deviceMemoryGb: number | null;
  cpuCores: number | null;
  storageQuotaGb: number | null;
  storageUsedGb: number | null;
}
