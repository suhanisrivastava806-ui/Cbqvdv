import React from 'react';
import {
  BatteryCharging,
  CheckCircle2,
  Cpu,
  Flame,
  HardDrive,
  MemoryStick,
  RotateCcw,
  Snowflake,
  Thermometer,
  Zap,
} from 'lucide-react';
import { TOTAL_RAM_MB, TOTAL_STORAGE_GB } from '../data/initialState';
import { formatRuntime, formatSize, formatTemp } from '../hooks/useOptimizerStore';
import {
  BrowserHardwareProbe,
  DeviceSettings,
  NavSection,
  OptimizationStepResult,
  OptimizationSummary,
  PowerProfile,
  TempUnit,
  ThermalSample,
} from '../types/optimizer';
import { ThermalChart } from './ThermalChart';

interface OverviewViewProps {
  batteryLevelPct: number;
  estimatedRemainingMinutes: number;
  estimatedPowerDrawW: number;
  currentThermal: ThermalSample;
  thermalHistory: ThermalSample[];
  tempUnit: TempUnit;
  onToggleTempUnit: () => void;
  usedRamMb: number;
  freeRamMb: number;
  ramUsagePct: number;
  activeProcessCount: number;
  usedStorageGb: number;
  freeStorageGb: number;
  selectedJunkMb: number;
  profiles: PowerProfile[];
  activeProfile: PowerProfile;
  onActivateProfile: (id: string) => void;
  settings: DeviceSettings;
  onUpdateSetting: <K extends keyof DeviceSettings>(key: K, value: DeviceSettings[K]) => void;
  isOptimizing: boolean;
  optimizationSteps: OptimizationStepResult[];
  lastOptimization: OptimizationSummary | null;
  onOptimizeNow: () => void;
  onTriggerCoolDown: () => void;
  coolingActive: boolean;
  stressTestActive: boolean;
  onToggleStressTest: () => void;
  onNavigate: (section: NavSection) => void;
  hardwareProbe: BrowserHardwareProbe;
  onResetDemo: () => void;
}

export function getThermalStateLabel(socTempC: number): {
  label: string;
  toneClass: string;
} {
  if (socTempC >= 43) {
    return {
      label: 'Throttle Risk',
      toneClass: 'text-red-600 dark:text-red-400',
    };
  }
  if (socTempC >= 39) {
    return {
      label: 'Elevated',
      toneClass: 'text-amber-600 dark:text-amber-400',
    };
  }
  return {
    label: 'Optimal',
    toneClass: 'text-emerald-600 dark:text-emerald-400',
  };
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  batteryLevelPct,
  estimatedRemainingMinutes,
  estimatedPowerDrawW,
  currentThermal,
  thermalHistory,
  tempUnit,
  onToggleTempUnit,
  usedRamMb,
  freeRamMb,
  ramUsagePct,
  activeProcessCount,
  usedStorageGb,
  freeStorageGb,
  selectedJunkMb,
  profiles,
  activeProfile,
  onActivateProfile,
  settings,
  onUpdateSetting,
  isOptimizing,
  optimizationSteps,
  lastOptimization,
  onOptimizeNow,
  onTriggerCoolDown,
  coolingActive,
  stressTestActive,
  onToggleStressTest,
  onNavigate,
  hardwareProbe,
  onResetDemo,
}) => {
  const thermalStatus = getThermalStateLabel(currentThermal.socTempC);

  return (
    <div className="space-y-6">
      {/* Focal Anchor: One-Tap Optimization Console */}
      <section className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Active Profile: {activeProfile.name}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{settings.refreshRate}Hz</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{estimatedPowerDrawW.toFixed(2)} W draw</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              System Optimization & Thermal Control
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Tune power parameters, purge {formatSize(selectedJunkMb)} of residual caches, trim idle background processes, and stabilize SoC temperature in a single pass.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOptimizeNow}
              disabled={isOptimizing}
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] disabled:opacity-70 text-white text-sm font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isOptimizing ? 'Running Full Sweep…' : 'One-Tap Optimize'}</span>
            </button>
            <button
              type="button"
              onClick={onTriggerCoolDown}
              disabled={coolingActive}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Snowflake className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>{coolingActive ? 'Cooling Active…' : 'Cool Down'}</span>
            </button>
          </div>
        </div>

        {/* Live Optimization Progress Steps OR Post-Run Results */}
        {optimizationSteps.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {optimizationSteps.map((step) => (
              <div key={step.id} className="flex items-start gap-2.5">
                <CheckCircle2
                  className={`w-4 h-4 mt-0.5 shrink-0 transition-colors ${
                    step.completed
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-300 dark:text-slate-600'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {step.label}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {step.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {lastOptimization && !isOptimizing && (
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-slate-700 dark:text-slate-300">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                Last Sweep ({lastOptimization.timestamp})
              </span>
              <span className="font-mono tabular-nums">
                Storage Freed: <strong>{formatSize(lastOptimization.freedStorageMb)}</strong>
              </span>
              <span className="font-mono tabular-nums">
                RAM Released: <strong>{formatSize(lastOptimization.freedRamMb)}</strong>
              </span>
              <span className="font-mono tabular-nums">
                Runtime Gain: <strong>+{lastOptimization.batteryGainMinutes}m</strong>
              </span>
              <span className="font-mono tabular-nums">
                Thermal Drop: <strong>-{lastOptimization.tempDropC.toFixed(1)}°C</strong>
              </span>
            </div>
          </div>
        )}
      </section>

      {/* 4-Column Hardware KPI Strip */}
      <section aria-label="Hardware Telemetry Summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Battery KPI */}
        <button
          type="button"
          onClick={() => onNavigate('thermal-battery')}
          className="text-left bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Battery & Runtime</span>
            <BatteryCharging className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {batteryLevelPct}%
            </span>
            <span className="text-xs font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
              {formatRuntime(estimatedRemainingMinutes)} left
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${batteryLevelPct}%` }}
            />
          </div>
          <div className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            5000 mAh · {estimatedPowerDrawW.toFixed(2)} W active draw
          </div>
        </button>

        {/* Live Temperature KPI */}
        <button
          type="button"
          onClick={() => onNavigate('thermal-battery')}
          className="text-left bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Live Temperature</span>
            <Thermometer className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {formatTemp(currentThermal.socTempC, tempUnit)}
            </span>
            <span className={`text-xs font-semibold ${thermalStatus.toneClass}`}>
              {thermalStatus.label}
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                currentThermal.socTempC >= 43
                  ? 'bg-red-600'
                  : currentThermal.socTempC >= 39
                  ? 'bg-amber-500'
                  : 'bg-blue-600'
              }`}
              style={{ width: `${Math.min(100, Math.max(15, ((currentThermal.socTempC - 24) / 26) * 100))}%` }}
            />
          </div>
          <div className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Cell {formatTemp(currentThermal.batteryTempC, tempUnit)} · GPU {formatTemp(currentThermal.gpuTempC, tempUnit)}
          </div>
        </button>

        {/* Memory KPI */}
        <button
          type="button"
          onClick={() => onNavigate('storage-ram')}
          className="text-left bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Memory Allocation</span>
            <MemoryStick className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {ramUsagePct}%
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              {formatSize(freeRamMb)} free
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${ramUsagePct}%` }}
            />
          </div>
          <div className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {(usedRamMb / 1024).toFixed(1)} / {(TOTAL_RAM_MB / 1024).toFixed(0)} GB · {activeProcessCount} active apps
          </div>
        </button>

        {/* Storage KPI */}
        <button
          type="button"
          onClick={() => onNavigate('storage-ram')}
          className="text-left bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Storage Space</span>
            <HardDrive className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {freeStorageGb} GB
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-300">
              available
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-slate-700 dark:bg-slate-300 rounded-full transition-all duration-300"
              style={{ width: `${Math.round((usedStorageGb / TOTAL_STORAGE_GB) * 100)}%` }}
            />
          </div>
          <div className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {usedStorageGb} / {TOTAL_STORAGE_GB} GB · {formatSize(selectedJunkMb)} cleanable
          </div>
        </button>
      </section>

      {/* 2-Column Analytical Split: Live Thermal Telemetry + Quick Power Profile & Tuning */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Real-Time Thermal Chart */}
        <section className="lg:col-span-7 bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Real-Time Temperature Monitor
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Live thermal telemetry sampled every 1.4 seconds across SoC and battery cell
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleStressTest}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    stressTestActive
                      ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{stressTestActive ? 'Stop Load Test' : 'Load Test'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleTempUnit}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  °{tempUnit}
                </button>
              </div>
            </div>

            <ThermalChart
              samples={thermalHistory}
              tempUnit={tempUnit}
              thermalCeilingC={activeProfile.thermalCeilingC}
            />
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">
              Charging IC: {formatTemp(currentThermal.chargerTempC, tempUnit)} · Ceiling: {formatTemp(activeProfile.thermalCeilingC, tempUnit)}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('thermal-battery')}
              className="text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer"
            >
              Open Full Thermal & Battery Suite →
            </button>
          </div>
        </section>

        {/* Right: Active Power Profile & Quick Settings */}
        <section className="lg:col-span-5 bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Power Profiles & Quick Tuning
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Switch active power envelope or adjust core hardware sliders
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('profiles')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
              >
                Manage Custom
              </button>
            </div>

            {/* Segmented Profile Selector */}
            <div className="grid grid-cols-2 gap-2">
              {profiles.slice(0, 4).map((profile) => {
                const isSelected = profile.id === activeProfile.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => onActivateProfile(profile.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 dark:border-blue-500'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {profile.name}
                      </span>
                      {isSelected && (
                        <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400 shrink-0">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {profile.refreshRate}Hz · {profile.cpuClockCapPct}% CPU
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick System Settings */}
            <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800/80">
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    Refresh Rate
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Lower Hz saves display driver power
                  </div>
                </div>
                <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {([60, 90, 120] as const).map((hz) => (
                    <button
                      key={hz}
                      type="button"
                      onClick={() => onUpdateSetting('refreshRate', hz)}
                      className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                        settings.refreshRate === hz
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {hz}Hz
                    </button>
                  ))}
                </div>
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    Network Radio
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    5G Auto shifts to LTE when idle
                  </div>
                </div>
                <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {([
                    { id: '4g-lte', label: '4G' },
                    { id: '5g-auto', label: '5G Auto' },
                    { id: '5g-standalone', label: '5G SA' },
                  ] as const).map((net) => (
                    <button
                      key={net.id}
                      type="button"
                      onClick={() => onUpdateSetting('networkMode', net.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        settings.networkMode === net.id
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {net.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    Always-On Display
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Disabling adds ~1.2 hrs standby
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.alwaysOnDisplay}
                  onClick={() => onUpdateSetting('alwaysOnDisplay', !settings.alwaysOnDisplay)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    settings.alwaysOnDisplay ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.alwaysOnDisplay ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
              Governor: {settings.cpuGovernor}
            </span>
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restore Demo State</span>
            </button>
          </div>
        </section>
      </div>

      {/* Hardware Probe Info Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>Device Model: Phone Hardware Profile (12 GB / 256 GB)</span>
          {hardwareProbe.cpuCores && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Host Logical Cores: {hardwareProbe.cpuCores}</span>
            </>
          )}
          {hardwareProbe.deviceMemoryGb && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Host RAM Hint: {hardwareProbe.deviceMemoryGb} GB</span>
            </>
          )}
          {hardwareProbe.batterySupported && hardwareProbe.batteryLevelPct !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Browser Battery API: {hardwareProbe.batteryLevelPct}%
                {hardwareProbe.batteryCharging ? ' (Charging)' : ''}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
