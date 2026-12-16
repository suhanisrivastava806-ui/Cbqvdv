import { useState } from 'react';
import { CheckCircle2, Moon, Sun } from 'lucide-react';
import { GamingBoostView } from './components/GamingBoostView';
import { OverviewView } from './components/OverviewView';
import { PowerProfilesView } from './components/PowerProfilesView';
import { StorageMemoryView } from './components/StorageMemoryView';
import { ThermalBatteryView } from './components/ThermalBatteryView';
import { TopBar } from './components/TopBar';
import { formatTemp, useOptimizerStore } from './hooks/useOptimizerStore';
import { NavSection } from './types/optimizer';

const SECTION_TITLES: Record<NavSection, string> = {
  overview: 'Overview',
  'storage-ram': 'Storage & RAM',
  'thermal-battery': 'Thermal & Battery',
  gaming: 'Gaming Boost',
  profiles: 'Power Profiles',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const store = useOptimizerStore();

  const handleGlobalOptimize = () => {
    setActiveSection('overview');
    store.runOneTapOptimization();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-slate-900 dark:bg-[#0B0F17] dark:text-slate-100 transition-colors duration-150">
      <TopBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onOptimizeNow={handleGlobalOptimize}
        isOptimizing={store.isOptimizing}
      />

      {/* Workspace Sub-Toolbar: Context + Live Temp Summary + Theme Toggle */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2 flex items-center justify-between gap-4">
        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <span>VoltCore</span>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-slate-800 dark:text-slate-200">
            {SECTION_TITLES[activeSection]}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            SoC {formatTemp(store.currentThermal.socTempC, store.tempUnit)} · Battery {store.batteryLevelPct}%
          </span>
          <button
            type="button"
            onClick={() => store.setDarkMode(!store.darkMode)}
            aria-label={store.darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121824] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {store.darkMode ? (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Action Feedback Banner */}
      {store.statusBanner && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-2">
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-800 dark:text-emerald-200"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>{store.statusBanner}</span>
          </div>
        </div>
      )}

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-24 md:pb-12">
        {activeSection === 'overview' && (
          <OverviewView
            batteryLevelPct={store.batteryLevelPct}
            estimatedRemainingMinutes={store.estimatedRemainingMinutes}
            estimatedPowerDrawW={store.estimatedPowerDrawW}
            currentThermal={store.currentThermal}
            thermalHistory={store.thermalHistory}
            tempUnit={store.tempUnit}
            onToggleTempUnit={() =>
              store.setTempUnit((u) => (u === 'C' ? 'F' : 'C'))
            }
            usedRamMb={store.usedRamMb}
            freeRamMb={store.freeRamMb}
            ramUsagePct={store.ramUsagePct}
            activeProcessCount={store.activeProcesses.length}
            usedStorageGb={store.usedStorageGb}
            freeStorageGb={store.freeStorageGb}
            selectedJunkMb={store.selectedJunkMb}
            profiles={store.profiles}
            activeProfile={store.activeProfile}
            onActivateProfile={store.activateProfile}
            settings={store.settings}
            onUpdateSetting={store.updateSetting}
            isOptimizing={store.isOptimizing}
            optimizationSteps={store.optimizationSteps}
            lastOptimization={store.lastOptimization}
            onOptimizeNow={store.runOneTapOptimization}
            onTriggerCoolDown={store.triggerCoolDown}
            coolingActive={store.coolingActive}
            stressTestActive={store.stressTestActive}
            onToggleStressTest={() => store.setStressTestActive((s) => !s)}
            onNavigate={setActiveSection}
            hardwareProbe={store.hardwareProbe}
            onResetDemo={store.resetDemoData}
          />
        )}

        {activeSection === 'storage-ram' && (
          <StorageMemoryView
            junkCategories={store.junkCategories}
            onToggleJunkCategory={store.toggleJunkCategory}
            onScanStorage={store.scanStorage}
            onCleanSelectedStorage={store.cleanSelectedStorage}
            isScanningStorage={store.isScanningStorage}
            isCleaningStorage={store.isCleaningStorage}
            totalJunkMb={store.totalJunkMb}
            selectedJunkMb={store.selectedJunkMb}
            usedStorageGb={store.usedStorageGb}
            freeStorageGb={store.freeStorageGb}
            processes={store.processes}
            usedRamMb={store.usedRamMb}
            freeRamMb={store.freeRamMb}
            ramUsagePct={store.ramUsagePct}
            onToggleProtection={store.toggleProcessProtection}
            onHibernateProcess={store.hibernateProcess}
            onTrimMemory={store.trimMemory}
          />
        )}

        {activeSection === 'thermal-battery' && (
          <ThermalBatteryView
            thermalHistory={store.thermalHistory}
            currentThermal={store.currentThermal}
            tempUnit={store.tempUnit}
            onToggleTempUnit={() =>
              store.setTempUnit((u) => (u === 'C' ? 'F' : 'C'))
            }
            activeProfile={store.activeProfile}
            coolingActive={store.coolingActive}
            onTriggerCoolDown={store.triggerCoolDown}
            stressTestActive={store.stressTestActive}
            onToggleStressTest={() => store.setStressTestActive((s) => !s)}
            settings={store.settings}
            onUpdateSetting={store.updateSetting}
            batteryLevelPct={store.batteryLevelPct}
            onChangeBatteryLevel={store.setBatteryLevelPct}
            estimatedPowerDrawW={store.estimatedPowerDrawW}
            estimatedRemainingMinutes={store.estimatedRemainingMinutes}
          />
        )}

        {activeSection === 'gaming' && (
          <GamingBoostView
            games={store.games}
            activeGame={store.activeGame}
            gamingConfig={store.gamingConfig}
            onSelectGame={store.selectGame}
            onToggleGameBoost={store.toggleGameBoost}
            onToggleOption={store.toggleGamingOption}
            onToggleSession={store.toggleGameSession}
            currentThermal={store.currentThermal}
            tempUnit={store.tempUnit}
            freeRamMb={store.freeRamMb}
          />
        )}

        {activeSection === 'profiles' && (
          <PowerProfilesView
            profiles={store.profiles}
            activeProfileId={store.activeProfileId}
            tempUnit={store.tempUnit}
            onActivateProfile={store.activateProfile}
            onSaveProfile={store.saveCustomProfile}
            onDeleteProfile={store.deleteCustomProfile}
          />
        )}
      </main>
    </div>
  );
}
