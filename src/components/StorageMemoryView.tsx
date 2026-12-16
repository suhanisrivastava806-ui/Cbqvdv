import React, { useMemo, useState } from 'react';
import {
  Check,
  HardDrive,
  Lock,
  MemoryStick,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Search,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  BASE_OS_AND_APPS_GB,
  SYSTEM_KERNEL_RAM_MB,
  TOTAL_RAM_MB,
  TOTAL_STORAGE_GB,
} from '../data/initialState';
import { formatSize } from '../hooks/useOptimizerStore';
import { JunkCategory, MemoryProcess } from '../types/optimizer';

interface StorageMemoryViewProps {
  junkCategories: JunkCategory[];
  onToggleJunkCategory: (id: string) => void;
  onScanStorage: () => void;
  onCleanSelectedStorage: () => void;
  isScanningStorage: boolean;
  isCleaningStorage: boolean;
  totalJunkMb: number;
  selectedJunkMb: number;
  usedStorageGb: number;
  freeStorageGb: number;
  processes: MemoryProcess[];
  usedRamMb: number;
  freeRamMb: number;
  ramUsagePct: number;
  onToggleProtection: (id: string) => void;
  onHibernateProcess: (id: string) => void;
  onTrimMemory: () => void;
}

type ProcessFilter = 'all' | 'active' | 'hibernated' | 'protected';

export const StorageMemoryView: React.FC<StorageMemoryViewProps> = ({
  junkCategories,
  onToggleJunkCategory,
  onScanStorage,
  onCleanSelectedStorage,
  isScanningStorage,
  isCleaningStorage,
  totalJunkMb,
  selectedJunkMb,
  usedStorageGb,
  freeStorageGb,
  processes,
  usedRamMb,
  freeRamMb,
  ramUsagePct,
  onToggleProtection,
  onHibernateProcess,
  onTrimMemory,
}) => {
  const [processFilter, setProcessFilter] = useState<ProcessFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProcesses = useMemo(() => {
    return processes.filter((proc) => {
      if (processFilter === 'active' && proc.hibernated) return false;
      if (processFilter === 'hibernated' && !proc.hibernated) return false;
      if (processFilter === 'protected' && !proc.protected) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          proc.name.toLowerCase().includes(q) ||
          proc.category.toLowerCase().includes(q) ||
          proc.packageName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [processes, processFilter, searchQuery]);

  const osPct = (BASE_OS_AND_APPS_GB / TOTAL_STORAGE_GB) * 100;
  const junkPct = (totalJunkMb / 1024 / TOTAL_STORAGE_GB) * 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Storage Cleaner & Memory Manager
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Remove unnecessary caches and residual files, or hibernate background processes holding RAM.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Storage & Unnecessary File Cleaner */}
        <section className="xl:col-span-6 bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <HardDrive className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Unnecessary File Cleaner
              </h2>
            </div>
            <button
              type="button"
              onClick={onScanStorage}
              disabled={isScanningStorage}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isScanningStorage ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isScanningStorage ? 'Scanning…' : 'Rescan Storage'}</span>
            </button>
          </div>

          {/* Segmented Storage Allocation Bar */}
          <div className="mt-5">
            <div className="flex items-baseline justify-between text-xs mb-2">
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {usedStorageGb} GB used of {TOTAL_STORAGE_GB} GB
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {freeStorageGb} GB free
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
              <div
                className="h-full bg-slate-700 dark:bg-slate-300 transition-all duration-300"
                style={{ width: `${osPct}%` }}
                title="OS & Installed Apps"
              />
              <div
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${junkPct}%` }}
                title="Cleanable Unnecessary Files"
              />
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-700 dark:bg-slate-300" />
                OS & Apps ({BASE_OS_AND_APPS_GB} GB)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Cleanable ({formatSize(totalJunkMb)})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700" />
                Free ({freeStorageGb} GB)
              </span>
            </div>
          </div>

          {/* Junk Categories List */}
          <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-slate-100 dark:border-slate-800">
            {junkCategories.map((cat) => {
              const isEmpty = cat.sizeMb === 0;
              return (
                <label
                  key={cat.id}
                  className={`flex items-start justify-between gap-4 py-3.5 cursor-pointer select-none ${
                    isEmpty ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={cat.selected}
                      onClick={(e) => {
                        e.preventDefault();
                        onToggleJunkCategory(cat.id);
                      }}
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        cat.selected
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                      }`}
                    >
                      {cat.selected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    </button>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {cat.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {cat.description}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 mt-1">
                        {isEmpty
                          ? `Cleaned${cat.lastCleanedAt ? ` at ${cat.lastCleanedAt}` : ''}`
                          : `${cat.fileCount.toLocaleString()} files · Safe to remove`}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-white shrink-0">
                    {formatSize(cat.sizeMb)}
                  </div>
                </label>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Selected to remove:{' '}
              <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                {formatSize(selectedJunkMb)}
              </strong>
            </div>
            <button
              type="button"
              onClick={onCleanSelectedStorage}
              disabled={selectedJunkMb === 0 || isCleaningStorage}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {isCleaningStorage
                  ? 'Cleaning…'
                  : selectedJunkMb > 0
                  ? `Clean ${formatSize(selectedJunkMb)}`
                  : 'All Clean'}
              </span>
            </button>
          </div>
        </section>

        {/* Right: Memory & Background Process Manager */}
        <section className="xl:col-span-6 bg-white dark:bg-[#121824] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <MemoryStick className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                RAM & Background Processes
              </h2>
            </div>
            <button
              type="button"
              onClick={onTrimMemory}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Trim Inactive RAM</span>
            </button>
          </div>

          {/* RAM Allocation Bar */}
          <div className="mt-5">
            <div className="flex items-baseline justify-between text-xs mb-2">
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {formatSize(usedRamMb)} used ({ramUsagePct}%)
              </span>
              <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
                {formatSize(freeRamMb)} available of {(TOTAL_RAM_MB / 1024).toFixed(0)} GB
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
              <div
                className="h-full bg-slate-600 dark:bg-slate-400 transition-all duration-300"
                style={{ width: `${(SYSTEM_KERNEL_RAM_MB / TOTAL_RAM_MB) * 100}%` }}
                title="System & Kernel"
              />
              <div
                className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
                style={{
                  width: `${((usedRamMb - SYSTEM_KERNEL_RAM_MB) / TOTAL_RAM_MB) * 100}%`,
                }}
                title="Active Background Apps"
              />
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter apps or packages…"
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'active', label: 'Active' },
                  { id: 'hibernated', label: 'Hibernated' },
                  { id: 'protected', label: 'Protected' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setProcessFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    processFilter === tab.id
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Process Rows */}
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-slate-100 dark:border-slate-800">
            {filteredProcesses.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No background processes match the current filter.
              </div>
            ) : (
              filteredProcesses.map((proc) => (
                <div
                  key={proc.id}
                  className={`py-3.5 flex items-center justify-between gap-3 ${
                    proc.hibernated ? 'opacity-60' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {proc.name}
                      </span>
                      {proc.protected && (
                        <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                          Protected
                        </span>
                      )}
                      {proc.hibernated && (
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Hibernated
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
                      {proc.category} · {proc.hibernated ? '0 MB' : `${proc.ramMb} MB`} ·{' '}
                      {proc.hibernated ? '0.0%' : `${proc.cpuPct.toFixed(1)}%`} CPU ·{' '}
                      {proc.hibernated ? '0%' : `${proc.batteryDrainPerHrPct}%/hr`}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleProtection(proc.id)}
                      title={proc.protected ? 'Unprotect app' : 'Protect app from auto-trim'}
                      aria-label={proc.protected ? `Unprotect ${proc.name}` : `Protect ${proc.name}`}
                      className={`min-w-[36px] min-h-[36px] rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                        proc.protected
                          ? 'border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-400'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {proc.protected ? (
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={proc.protected}
                      onClick={() => onHibernateProcess(proc.id)}
                      className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {proc.hibernated ? (
                        <>
                          <PlayCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                          <span>Resume</span>
                        </>
                      ) : (
                        <>
                          <PauseCircle className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                          <span>Hibernate</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
