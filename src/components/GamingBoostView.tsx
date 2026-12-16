import React from 'react';
import {
  Gamepad2,
  Play,
  Square,
  Thermometer,
} from 'lucide-react';
import { formatTemp } from '../hooks/useOptimizerStore';
import {
  GameTitle,
  GamingBoostConfig,
  TempUnit,
  ThermalSample,
} from '../types/optimizer';

interface GamingBoostViewProps {
  games: GameTitle[];
  activeGame: GameTitle;
  gamingConfig: GamingBoostConfig;
  onSelectGame: (id: string) => void;
  onToggleGameBoost: (id: string) => void;
  onToggleOption: (
    key: keyof Pick<
      GamingBoostConfig,
      | 'gpuPriority'
      | 'touchSampling360Hz'
      | 'networkQos'
      | 'blockNotifications'
      | 'backgroundFreeze'
      | 'thermalFramePacing'
    >
  ) => void;
  onToggleSession: () => void;
  currentThermal: ThermalSample;
  tempUnit: TempUnit;
  freeRamMb: number;
}

const BOOST_CONTROLS: {
  key: keyof Pick<
    GamingBoostConfig,
    | 'gpuPriority'
    | 'touchSampling360Hz'
    | 'networkQos'
    | 'blockNotifications'
    | 'backgroundFreeze'
    | 'thermalFramePacing'
  >;
  title: string;
  description: string;
}[] = [
  {
    key: 'gpuPriority',
    title: 'GPU Shader & Vulkan Priority',
    description: 'Pins graphics pipeline threads to prime cores and raises GPU clock floor',
  },
  {
    key: 'touchSampling360Hz',
    title: '360Hz Touch Sampling Rate',
    description: 'Reduces digitizer input latency during rapid competitive swipes',
  },
  {
    key: 'networkQos',
    title: 'Low-Latency Packet Prioritization',
    description: 'Prioritizes game UDP traffic and defers background cloud uploads',
  },
  {
    key: 'backgroundFreeze',
    title: 'Auto-Freeze Background Processes',
    description: 'Suspends non-protected apps on game launch to reserve RAM',
  },
  {
    key: 'thermalFramePacing',
    title: 'Thermal Frame Pacing',
    description: 'Smooths frame delivery to prevent sudden thermal throttling spikes',
  },
  {
    key: 'blockNotifications',
    title: 'Do Not Disturb Overlay Shield',
    description: 'Silences heads-up banners and incoming ringers during active play',
  },
];

export const GamingBoostView: React.FC<GamingBoostViewProps> = ({
  games,
  activeGame,
  gamingConfig,
  onSelectGame,
  onToggleGameBoost,
  onToggleOption,
  onToggleSession,
  currentThermal,
  tempUnit,
  freeRamMb,
}) => {
  const fpsGainPct = Math.max(
    0,
    Math.round(((activeGame.currentFps - activeGame.targetFps * 0.78) / (activeGame.targetFps * 0.78)) * 100)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Gaming Performance Boost
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Configure GPU scheduling, touch polling, network QoS, and thermal pacing for sustained frame rates.
        </p>
      </div>

      {/* Active Game Session Telemetry Banner */}
      <section className="bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Selected Title</span>
              <span aria-hidden="true">·</span>
              <span>{activeGame.genre}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{activeGame.storageGb} GB</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {activeGame.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {gamingConfig.sessionActive
                ? 'Active gaming session running — live thermal and power draw reflect GPU load.'
                : 'Start a test session to observe real-time thermal load, RAM reservation, and frame pacing.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleSession}
            className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              gamingConfig.sessionActive
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {gamingConfig.sessionActive ? (
              <>
                <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>End Boost Session</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Start Boost Session</span>
              </>
            )}
          </button>
        </div>

        {/* 4-Column Gaming Performance Metrics */}
        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Projected Frame Rate</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {activeGame.currentFps} FPS
              </span>
              <span className="text-xs font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                +{fpsGainPct}%
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
              Target {activeGame.targetFps} FPS
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Frame Time & GPU Load</div>
            <div className="mt-1 font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {activeGame.frameTimeMs} ms
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
              GPU Utilization: {activeGame.gpuLoadPct}%
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Available Headroom</div>
            <div className="mt-1 font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {(freeRamMb / 1024).toFixed(1)} GB
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Free RAM for textures
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
              <Thermometer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>GPU / SoC Temp</span>
            </div>
            <div className="mt-1 font-display text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {formatTemp(currentThermal.gpuTempC, tempUnit)}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
              SoC: {formatTemp(currentThermal.socTempC, tempUnit)}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Game Library */}
        <section className="lg:col-span-5 bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <Gamepad2 className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Installed Games
            </h2>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-slate-100 dark:border-slate-800">
            {games.map((game) => {
              const isSelected = game.id === activeGame.id;
              return (
                <div
                  key={game.id}
                  className={`py-3.5 flex items-center justify-between gap-3 ${
                    isSelected ? 'bg-blue-50/40 dark:bg-blue-950/20 -mx-3 px-3 rounded-xl' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectGame(game.id)}
                    className="text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {game.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                      {game.genre} · Target {game.targetFps} FPS · {game.storageGb} GB
                    </div>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={game.boostEnabled}
                    aria-label={`Enable boost for ${game.title}`}
                    onClick={() => onToggleGameBoost(game.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors shrink-0 cursor-pointer ${
                      game.boostEnabled
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {game.boostEnabled ? 'Boost On' : 'Off'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Hardware & Network Boost Options */}
        <section className="lg:col-span-7 bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Hardware & Network Acceleration
          </h2>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-slate-100 dark:border-slate-800">
            {BOOST_CONTROLS.map((ctrl) => {
              const enabled = gamingConfig[ctrl.key];
              return (
                <div
                  key={ctrl.key}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {ctrl.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {ctrl.description}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => onToggleOption(ctrl.key)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      enabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
