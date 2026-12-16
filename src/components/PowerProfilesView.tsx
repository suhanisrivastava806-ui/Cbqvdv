import React, { useState } from 'react';
import {
  Check,
  Edit3,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { formatTemp } from '../hooks/useOptimizerStore';
import {
  BackgroundSyncPolicy,
  NetworkMode,
  PowerProfile,
  RefreshRate,
  TempUnit,
} from '../types/optimizer';

interface PowerProfilesViewProps {
  profiles: PowerProfile[];
  activeProfileId: string;
  tempUnit: TempUnit;
  onActivateProfile: (id: string) => void;
  onSaveProfile: (profile: Omit<PowerProfile, 'isBuiltIn'>) => void;
  onDeleteProfile: (id: string) => void;
}

const EMPTY_DRAFT: Omit<PowerProfile, 'isBuiltIn'> = {
  id: '',
  name: '',
  description: '',
  cpuClockCapPct: 80,
  refreshRate: 90,
  thermalCeilingC: 40,
  brightnessCapPct: 85,
  backgroundSync: 'adaptive',
  networkMode: '5g-auto',
  hapticsEnabled: true,
  locationAccuracy: 'balanced',
};

export const PowerProfilesView: React.FC<PowerProfilesViewProps> = ({
  profiles,
  activeProfileId,
  tempUnit,
  onActivateProfile,
  onSaveProfile,
  onDeleteProfile,
}) => {
  const [editingDraft, setEditingDraft] = useState<Omit<PowerProfile, 'isBuiltIn'> | null>(
    null
  );
  const [formError, setFormError] = useState<string | null>(null);

  const openNewBuilder = () => {
    setFormError(null);
    setEditingDraft({
      ...EMPTY_DRAFT,
      id: `custom-${Date.now()}`,
      name: 'Custom Travel Mode',
      description: 'Tailored CPU, display, and thermal envelope.',
    });
  };

  const openEditBuilder = (profile: PowerProfile) => {
    setFormError(null);
    setEditingDraft({
      id: profile.isBuiltIn ? `custom-${Date.now()}` : profile.id,
      name: profile.isBuiltIn ? `${profile.name} Copy` : profile.name,
      description: profile.description,
      cpuClockCapPct: profile.cpuClockCapPct,
      refreshRate: profile.refreshRate,
      thermalCeilingC: profile.thermalCeilingC,
      brightnessCapPct: profile.brightnessCapPct,
      backgroundSync: profile.backgroundSync,
      networkMode: profile.networkMode,
      hapticsEnabled: profile.hapticsEnabled,
      locationAccuracy: profile.locationAccuracy,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDraft) return;
    if (!editingDraft.name.trim()) {
      setFormError('Please enter a profile name.');
      return;
    }
    onSaveProfile({
      ...editingDraft,
      name: editingDraft.name.trim(),
      description:
        editingDraft.description.trim() ||
        `Custom ${editingDraft.refreshRate}Hz profile capped at ${editingDraft.cpuClockCapPct}% CPU.`,
    });
    onActivateProfile(editingDraft.id);
    setEditingDraft(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Custom Power Profiles
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Switch between calibrated presets or build custom power, refresh-rate, and thermal ceiling profiles.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewBuilder}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New Custom Profile</span>
        </button>
      </div>

      {/* Custom Profile Builder Form */}
      {editingDraft && (
        <section className="bg-white dark:bg-[#121824] border border-blue-300 dark:border-blue-800 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Configure Power Profile
            </h2>
            <button
              type="button"
              onClick={() => setEditingDraft(null)}
              aria-label="Close profile editor"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="mt-5 space-y-5">
            {formError && (
              <div className="text-xs font-medium text-red-600 dark:text-red-400">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Profile Name
                </label>
                <input
                  type="text"
                  value={editingDraft.name}
                  onChange={(e) =>
                    setEditingDraft({ ...editingDraft, name: e.target.value })
                  }
                  placeholder="e.g., Night Commute"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  value={editingDraft.description}
                  onChange={(e) =>
                    setEditingDraft({ ...editingDraft, description: e.target.value })
                  }
                  placeholder="Optional summary of intended use"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    CPU Clock Cap
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {editingDraft.cpuClockCapPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={45}
                  max={100}
                  value={editingDraft.cpuClockCapPct}
                  onChange={(e) =>
                    setEditingDraft({
                      ...editingDraft,
                      cpuClockCapPct: Number(e.target.value),
                    })
                  }
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Thermal Throttle Ceiling
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {formatTemp(editingDraft.thermalCeilingC, tempUnit)}
                  </span>
                </div>
                <input
                  type="range"
                  min={37}
                  max={45}
                  step={0.5}
                  value={editingDraft.thermalCeilingC}
                  onChange={(e) =>
                    setEditingDraft({
                      ...editingDraft,
                      thermalCeilingC: Number(e.target.value),
                    })
                  }
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Max Brightness Cap
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {editingDraft.brightnessCapPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={100}
                  value={editingDraft.brightnessCapPct}
                  onChange={(e) =>
                    setEditingDraft({
                      ...editingDraft,
                      brightnessCapPct: Number(e.target.value),
                    })
                  }
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Refresh Rate
                </div>
                <div className="grid grid-cols-3 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {([60, 90, 120] as RefreshRate[]).map((hz) => (
                    <button
                      key={hz}
                      type="button"
                      onClick={() =>
                        setEditingDraft({ ...editingDraft, refreshRate: hz })
                      }
                      className={`py-1.5 text-xs font-mono font-medium rounded-md cursor-pointer ${
                        editingDraft.refreshRate === hz
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {hz}Hz
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Background Sync
                </div>
                <div className="grid grid-cols-3 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {(
                    [
                      { id: 'restricted', label: 'Strict' },
                      { id: 'adaptive', label: 'Adaptive' },
                      { id: 'unrestricted', label: 'Open' },
                    ] as { id: BackgroundSyncPolicy; label: string }[]
                  ).map((sync) => (
                    <button
                      key={sync.id}
                      type="button"
                      onClick={() =>
                        setEditingDraft({ ...editingDraft, backgroundSync: sync.id })
                      }
                      className={`py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                        editingDraft.backgroundSync === sync.id
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {sync.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Cellular Modem
                </div>
                <div className="grid grid-cols-3 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {(
                    [
                      { id: '4g-lte', label: '4G' },
                      { id: '5g-auto', label: '5G Auto' },
                      { id: '5g-standalone', label: '5G SA' },
                    ] as { id: NetworkMode; label: string }[]
                  ).map((net) => (
                    <button
                      key={net.id}
                      type="button"
                      onClick={() =>
                        setEditingDraft({ ...editingDraft, networkMode: net.id })
                      }
                      className={`py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                        editingDraft.networkMode === net.id
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {net.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingDraft(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                Save & Activate
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Profiles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {profiles.map((profile) => {
          const isActive = profile.id === activeProfileId;
          return (
            <div
              key={profile.id}
              className={`bg-white dark:bg-[#121824] border rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-colors ${
                isActive
                  ? 'border-blue-600 dark:border-blue-500'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{profile.isBuiltIn ? 'System Preset' : 'Custom Profile'}</span>
                      {isActive && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-blue-600 dark:text-blue-400">
                            Active
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                      {profile.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditBuilder(profile)}
                      title={profile.isBuiltIn ? 'Duplicate & Customize' : 'Edit Profile'}
                      aria-label={`Edit ${profile.name}`}
                      className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    {!profile.isBuiltIn && (
                      <button
                        type="button"
                        onClick={() => onDeleteProfile(profile.id)}
                        title="Delete custom profile"
                        aria-label={`Delete ${profile.name}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                  {profile.description}
                </p>

                <dl className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">CPU Ceiling</dt>
                    <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5">
                      {profile.cpuClockCapPct}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Refresh Rate</dt>
                    <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5">
                      {profile.refreshRate}Hz
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Thermal Cap</dt>
                    <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5">
                      {formatTemp(profile.thermalCeilingC, tempUnit)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Brightness Cap</dt>
                    <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5">
                      {profile.brightnessCapPct}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">BG Sync</dt>
                    <dd className="font-semibold text-slate-900 dark:text-white mt-0.5 capitalize">
                      {profile.backgroundSync}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Radio</dt>
                    <dd className="font-semibold text-slate-900 dark:text-white mt-0.5 uppercase">
                      {profile.networkMode === '4g-lte'
                        ? '4G LTE'
                        : profile.networkMode === '5g-auto'
                        ? '5G Auto'
                        : '5G SA'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onActivateProfile(profile.id)}
                  disabled={isActive}
                  className={`w-full min-h-[42px] rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 cursor-default'
                      : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white'
                  }`}
                >
                  {isActive ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Active Profile</span>
                    </>
                  ) : (
                    <span>Apply Profile</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
