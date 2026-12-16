import React from 'react';
import {
  BatteryCharging,
  Flame,
  Snowflake,
  Thermometer,
} from 'lucide-react';
import { formatRuntime, formatTemp } from '../hooks/useOptimizerStore';
import {
  DeviceSettings,
  PowerProfile,
  TempUnit,
  ThermalSample,
} from '../types/optimizer';
import { getThermalStateLabel } from './OverviewView';
import { ThermalChart } from './ThermalChart';

interface ThermalBatteryViewProps {
  thermalHistory: ThermalSample[];
  currentThermal: ThermalSample;
  tempUnit: TempUnit;
  onToggleTempUnit: () => void;
  activeProfile: PowerProfile;
  coolingActive: boolean;
  onTriggerCoolDown: () => void;
  stressTestActive: boolean;
  onToggleStressTest: () => void;
  settings: DeviceSettings;
  onUpdateSetting: <K extends keyof DeviceSettings>(key: K, value: DeviceSettings[K]) => void;
  batteryLevelPct: number;
  onChangeBatteryLevel: (pct: number) => void;
  estimatedPowerDrawW: number;
  estimatedRemainingMinutes: number;
}

export const ThermalBatteryView: React.FC<ThermalBatteryViewProps> = ({
  thermalHistory,
  currentThermal,
  tempUnit,
  onToggleTempUnit,
  activeProfile,
  coolingActive,
  onTriggerCoolDown,
  stressTestActive,
  onToggleStressTest,
  settings,
  onUpdateSetting,
  batteryLevelPct,
  onChangeBatteryLevel,
  estimatedPowerDrawW,
  estimatedRemainingMinutes,
}) => {
  const sensors = [
    {
      name: 'SoC CPU Package',
      valueC: currentThermal.socTempC,
      detail: `Governor: ${settings.cpuGovernor}`,
    },
    {
      name: 'GPU Shader Core',
      valueC: currentThermal.gpuTempC,
      detail: `Refresh: ${settings.refreshRate}Hz`,
    },
    {
      name: 'Li-Po Battery Cell',
      valueC: currentThermal.batteryTempC,
      detail: `5000 mAh · 3.88 V`,
    },
    {
      name: 'Charging & PMIC IC',
      valueC: currentThermal.chargerTempC,
      detail: `${estimatedPowerDrawW.toFixed(2)} W active draw`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Thermal Telemetry & Battery Tuning
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Monitor real-time hardware temperatures and configure display, radio, and CPU settings for longer battery runtime.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleStressTest}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              stressTestActive
                ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121824] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Flame className="w-4 h-4" aria-hidden="true" />
            <span>{stressTestActive ? 'Stop Thermal Load' : 'Simulate Heavy Load'}</span>
          </button>
          <button
            type="button"
            onClick={onTriggerCoolDown}
            disabled={coolingActive}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Snowflake className="w-4 h-4" aria-hidden="true" />
            <span>{coolingActive ? 'Cooling Active…' : 'Cool Down Device'}</span>
          </button>
        </div>
      </div>

      {/* 4-Zone Sensor Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {sensors.map((sensor) => {
          const status = getThermalStateLabel(sensor.valueC);
          return (
            <div
              key={sensor.name}
              className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 rounded-2xl p-5"
            >
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{sensor.name}</span>
                <Thermometer className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span className="font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {formatTemp(sensor.valueC, tempUnit)}
                </span>
                <span className={`text-xs font-semibold ${status.toneClass}`}>
                  {status.label}
                </span>
              </div>
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {sensor.detail}
              </div>
            </div>
          );
        })}
      </section>

      {/* Live Thermal Chart Panel */}
      <section className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Live Sensor History (45s Window)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Hover or touch across the timeline to inspect instantaneous power draw and thermal delta
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTempUnit}
            className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Unit: °{tempUnit}
          </button>
        </div>

        <ThermalChart
          samples={thermalHistory}
          tempUnit={tempUnit}
          thermalCeilingC={activeProfile.thermalCeilingC}
          height={260}
        />
      </section>

      {/* Battery & Device Settings Optimizer */}
      <section className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <BatteryCharging className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Phone Battery & Performance Settings
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Changes immediately update estimated power draw and remaining screen/standby runtime
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 text-right">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Estimated Runtime</div>
              <div className="font-display text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {formatRuntime(estimatedRemainingMinutes)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Power Draw</div>
              <div className="font-display text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {estimatedPowerDrawW.toFixed(2)} W
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 divide-y md:divide-y-0 divide-slate-100 dark:divide-slate-800 mt-4">
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {/* Display Refresh Rate */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Display Refresh Rate
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  60Hz extends battery; 120Hz maximizes motion fluidity
                </div>
              </div>
              <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
                {([60, 90, 120] as const).map((hz) => (
                  <button
                    key={hz}
                    type="button"
                    onClick={() => onUpdateSetting('refreshRate', hz)}
                    className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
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

            {/* CPU Governor */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  CPU Frequency Governor
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Controls how aggressively SoC cores boost under load
                </div>
              </div>
              <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
                {(
                  [
                    { id: 'powersave', label: 'Save' },
                    { id: 'schedutil', label: 'Balanced' },
                    { id: 'performance', label: 'Peak' },
                  ] as const
                ).map((gov) => (
                  <button
                    key={gov.id}
                    type="button"
                    onClick={() => onUpdateSetting('cpuGovernor', gov.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      settings.cpuGovernor === gov.id
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {gov.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Network Mode */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Cellular Modem Mode
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  5G Auto switches to 4G LTE during background tasks
                </div>
              </div>
              <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
                {(
                  [
                    { id: '4g-lte', label: '4G' },
                    { id: '5g-auto', label: '5G Auto' },
                    { id: '5g-standalone', label: '5G SA' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onUpdateSetting('networkMode', mode.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      settings.networkMode === mode.id
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Display Brightness Slider */}
            <div className="py-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-900 dark:text-slate-100">
                  Display Brightness Level
                </span>
                <span className="font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {settings.brightnessPct}%
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                value={settings.brightnessPct}
                onChange={(e) => onUpdateSetting('brightnessPct', Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
                aria-label="Display Brightness Level"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {/* Background Sync */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Background App Sync
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Limits wake-locks for social and cloud feeds
                </div>
              </div>
              <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
                {(
                  [
                    { id: 'restricted', label: 'Strict' },
                    { id: 'adaptive', label: 'Adaptive' },
                    { id: 'unrestricted', label: 'Open' },
                  ] as const
                ).map((sync) => (
                  <button
                    key={sync.id}
                    type="button"
                    onClick={() => onUpdateSetting('backgroundSync', sync.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      settings.backgroundSync === sync.id
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {sync.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Location Polling */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  GPS & Location Accuracy
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Battery Saving relies on Wi-Fi and cell triangulation
                </div>
              </div>
              <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
                {(
                  [
                    { id: 'battery-saving', label: 'Low' },
                    { id: 'balanced', label: 'Balanced' },
                    { id: 'high', label: 'High' },
                  ] as const
                ).map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => onUpdateSetting('locationAccuracy', loc.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      settings.locationAccuracy === loc.id
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {loc.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Always-On Display & Haptics */}
            <div className="py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Always-On Display & System Haptics
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Toggle passive screen clock and vibration motor
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onUpdateSetting('alwaysOnDisplay', !settings.alwaysOnDisplay)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    settings.alwaysOnDisplay
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  AOD {settings.alwaysOnDisplay ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSetting('hapticsEnabled', !settings.hapticsEnabled)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    settings.hapticsEnabled
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Haptics {settings.hapticsEnabled ? 'On' : 'Off'}
                </button>
              </div>
            </div>

            {/* Simulated Charge Level Calibration */}
            <div className="py-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-900 dark:text-slate-100">
                  Battery Charge Level (Runtime Estimator)
                </span>
                <span className="font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {batteryLevelPct}%
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={batteryLevelPct}
                onChange={(e) => onChangeBatteryLevel(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
                aria-label="Battery Charge Level"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
