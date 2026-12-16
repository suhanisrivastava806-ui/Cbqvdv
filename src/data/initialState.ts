import {
  DeviceSettings,
  GameTitle,
  GamingBoostConfig,
  JunkCategory,
  MemoryProcess,
  PowerProfile,
  ThermalSample,
} from '../types/optimizer';

export const TOTAL_STORAGE_GB = 256;
export const BASE_OS_AND_APPS_GB = 148.4;
export const TOTAL_RAM_MB = 12288; // 12 GB LPDDR5X
export const SYSTEM_KERNEL_RAM_MB = 3120;
export const BATTERY_CAPACITY_MAH = 5000;

export const DEFAULT_PROFILES: PowerProfile[] = [
  {
    id: 'endurance',
    name: 'Endurance',
    description: 'Maximizes standby and screen-on runtime by capping refresh rate, limiting background polling, and holding conservative clocks.',
    isBuiltIn: true,
    cpuClockCapPct: 62,
    refreshRate: 60,
    thermalCeilingC: 37.5,
    brightnessCapPct: 65,
    backgroundSync: 'restricted',
    networkMode: '4g-lte',
    hapticsEnabled: false,
    locationAccuracy: 'battery-saving',
  },
  {
    id: 'balanced',
    name: 'Balanced',
    description: 'Adaptive daily tuning that scales clocks on demand while keeping standby drain and skin temperature low.',
    isBuiltIn: true,
    cpuClockCapPct: 84,
    refreshRate: 90,
    thermalCeilingC: 40.0,
    brightnessCapPct: 85,
    backgroundSync: 'adaptive',
    networkMode: '5g-auto',
    hapticsEnabled: true,
    locationAccuracy: 'balanced',
  },
  {
    id: 'performance',
    name: 'Peak Performance',
    description: 'Unlocks 120Hz fluidity, aggressive scheduler ramp-up, and full 5G throughput for heavy multitasking.',
    isBuiltIn: true,
    cpuClockCapPct: 100,
    refreshRate: 120,
    thermalCeilingC: 42.5,
    brightnessCapPct: 100,
    backgroundSync: 'unrestricted',
    networkMode: '5g-standalone',
    hapticsEnabled: true,
    locationAccuracy: 'high',
  },
  {
    id: 'esports',
    name: 'Esports Thermal',
    description: 'Sustained GPU and CPU clock floors with elevated thermal headroom and background sync paused during play.',
    isBuiltIn: true,
    cpuClockCapPct: 98,
    refreshRate: 120,
    thermalCeilingC: 44.0,
    brightnessCapPct: 95,
    backgroundSync: 'restricted',
    networkMode: '5g-standalone',
    hapticsEnabled: true,
    locationAccuracy: 'balanced',
  },
];

export const INITIAL_SETTINGS: DeviceSettings = {
  refreshRate: 120,
  brightnessPct: 78,
  adaptiveBrightness: false,
  networkMode: '5g-standalone',
  backgroundSync: 'unrestricted',
  locationAccuracy: 'high',
  hapticsEnabled: true,
  alwaysOnDisplay: true,
  cpuGovernor: 'performance',
  screenTimeoutSec: 120,
};

export const INITIAL_JUNK_CATEGORIES: JunkCategory[] = [
  {
    id: 'app-cache',
    name: 'Application Caches',
    description: 'Cached webviews, feed images, and shader intermediates across installed apps',
    sizeMb: 1420,
    fileCount: 3842,
    selected: true,
    safeToClean: true,
    lastCleanedAt: null,
  },
  {
    id: 'apk-residuals',
    name: 'Obsolete Installers & APKs',
    description: 'Completed package archives and leftover update bundles in Downloads',
    sizeMb: 685,
    fileCount: 14,
    selected: true,
    safeToClean: true,
    lastCleanedAt: null,
  },
  {
    id: 'media-thumbs',
    name: 'Temporary Media Thumbnails',
    description: 'Regenerable gallery preview indexes and messenger sticker caches',
    sizeMb: 512,
    fileCount: 6190,
    selected: true,
    safeToClean: true,
    lastCleanedAt: null,
  },
  {
    id: 'system-logs',
    name: 'Diagnostic Crash Logs',
    description: 'Archived kernel dumps, ANR traces, and rotated telemetry logs',
    sizeMb: 294,
    fileCount: 418,
    selected: true,
    safeToClean: true,
    lastCleanedAt: null,
  },
  {
    id: 'offline-temp',
    name: 'Stale Offline Buffers',
    description: 'Pre-fetched video segments and expired map tile caches older than 30 days',
    sizeMb: 940,
    fileCount: 726,
    selected: false,
    safeToClean: true,
    lastCleanedAt: null,
  },
];

export const INITIAL_PROCESSES: MemoryProcess[] = [
  {
    id: 'proc-social-1',
    name: 'Streamline Social',
    packageName: 'com.streamline.feed',
    category: 'Social',
    ramMb: 890,
    cpuPct: 7.4,
    batteryDrainPerHrPct: 3.1,
    protected: false,
    hibernated: false,
  },
  {
    id: 'proc-video-1',
    name: 'PulseTube Video',
    packageName: 'com.pulsetube.player',
    category: 'Media',
    ramMb: 740,
    cpuPct: 5.2,
    batteryDrainPerHrPct: 2.4,
    protected: false,
    hibernated: false,
  },
  {
    id: 'proc-maps-1',
    name: 'TerraNav Maps',
    packageName: 'com.terranav.gps',
    category: 'Navigation',
    ramMb: 620,
    cpuPct: 6.8,
    batteryDrainPerHrPct: 3.6,
    protected: false,
    hibernated: false,
  },
  {
    id: 'proc-cloud-1',
    name: 'DriveVault Sync',
    packageName: 'com.drivevault.sync',
    category: 'Utility',
    ramMb: 480,
    cpuPct: 4.1,
    batteryDrainPerHrPct: 1.9,
    protected: false,
    hibernated: false,
  },
  {
    id: 'proc-msg-1',
    name: 'Relay Messenger',
    packageName: 'com.relay.chat',
    category: 'Social',
    ramMb: 410,
    cpuPct: 1.8,
    batteryDrainPerHrPct: 0.9,
    protected: true,
    hibernated: false,
  },
  {
    id: 'proc-music-1',
    name: 'WaveHiFi Audio',
    packageName: 'com.wavehifi.audio',
    category: 'Media',
    ramMb: 360,
    cpuPct: 2.3,
    batteryDrainPerHrPct: 1.1,
    protected: false,
    hibernated: false,
  },
  {
    id: 'proc-store-1',
    name: 'AppCatalog Updater',
    packageName: 'com.catalog.updater',
    category: 'System',
    ramMb: 315,
    cpuPct: 3.5,
    batteryDrainPerHrPct: 1.5,
    protected: false,
    hibernated: false,
  },
  {
    id: 'proc-health-1',
    name: 'StepPulse Tracker',
    packageName: 'com.steppulse.sensor',
    category: 'Utility',
    ramMb: 215,
    cpuPct: 1.1,
    batteryDrainPerHrPct: 0.5,
    protected: true,
    hibernated: false,
  },
];

export const INITIAL_GAMES: GameTitle[] = [
  {
    id: 'game-genshin',
    title: 'Aetheris: Open World RPG',
    genre: 'Action RPG',
    targetFps: 60,
    currentFps: 54,
    frameTimeMs: 18.5,
    gpuLoadPct: 86,
    storageGb: 24.6,
    boostEnabled: true,
  },
  {
    id: 'game-codm',
    title: 'StrikeFront Tactical',
    genre: 'Competitive FPS',
    targetFps: 120,
    currentFps: 98,
    frameTimeMs: 10.2,
    gpuLoadPct: 79,
    storageGb: 16.2,
    boostEnabled: true,
  },
  {
    id: 'game-asphalt',
    title: 'Apex Velocity Nitro',
    genre: 'Arcade Racing',
    targetFps: 90,
    currentFps: 81,
    frameTimeMs: 12.3,
    gpuLoadPct: 74,
    storageGb: 6.8,
    boostEnabled: false,
  },
  {
    id: 'game-starrail',
    title: 'Astral Vanguard',
    genre: 'Turn-Based Strategy',
    targetFps: 60,
    currentFps: 58,
    frameTimeMs: 17.2,
    gpuLoadPct: 68,
    storageGb: 19.4,
    boostEnabled: true,
  },
];

export const INITIAL_GAMING_CONFIG: GamingBoostConfig = {
  gpuPriority: true,
  touchSampling360Hz: true,
  networkQos: true,
  blockNotifications: true,
  backgroundFreeze: true,
  thermalFramePacing: true,
  activeGameId: 'game-codm',
  sessionActive: false,
};

export function createInitialThermalHistory(): ThermalSample[] {
  const now = Date.now();
  const samples: ThermalSample[] = [];
  for (let i = 23; i >= 0; i--) {
    const t = now - i * 1500;
    const d = new Date(t);
    const label = d.toLocaleTimeString([], { minute: '2-digit', second: '2-digit' });
    const wave = Math.sin(i * 0.45) * 0.45;
    const batteryTempC = Number((35.6 + wave).toFixed(1));
    const socTempC = Number((40.2 + wave * 1.4).toFixed(1));
    const gpuTempC = Number((38.8 + wave * 1.2).toFixed(1));
    const chargerTempC = Number((33.9 + wave * 0.6).toFixed(1));
    samples.push({
      timestamp: t,
      label,
      batteryTempC,
      socTempC,
      gpuTempC,
      chargerTempC,
      powerDrawW: Number((3.4 + Math.abs(wave) * 0.6).toFixed(2)),
    });
  }
  return samples;
}
