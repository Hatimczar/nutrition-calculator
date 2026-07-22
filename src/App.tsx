import { useState } from 'react'
import { AppStateProvider } from './state/AppStateContext'
import { TargetsTab } from './features/targets/TargetsTab'
import { Dashboard } from './features/dashboard/Dashboard'
import { AddFoodScreen } from './features/food-entry/AddFoodScreen'
import { DiaryView } from './features/diary/DiaryView'
import { MealsView } from './features/meals/MealsView'
import { CustomFoodsView } from './features/custom-foods/CustomFoodsView'
import { Disclaimer } from './components/Disclaimer'

type Tab = 'targets' | 'dashboard' | 'add-food' | 'diary' | 'meals' | 'custom-foods'

const TABS: { id: Tab; label: string }[] = [
  { id: 'targets', label: 'Targets' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'add-food', label: 'Add Food' },
  { id: 'diary', label: 'Diary' },
  { id: 'meals', label: 'Saved Meals' },
  { id: 'custom-foods', label: 'Custom Foods' },
]

function AppShell() {
  const [tab, setTab] = useState<Tab>('targets')

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:py-12">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">
            Daily Nutrition Calculator
          </h1>
          <p className="mt-3 text-base text-slate-500 dark:text-slate-400">
            Enter your body weight to estimate your daily nutrition targets, then log what you eat
            to track progress against them.
          </p>
        </header>

        <nav className="flex flex-wrap justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          {TABS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setTab(option.id)}
              className={`min-h-[40px] rounded-xl px-3 py-2 text-sm font-semibold transition ${
                tab === option.id
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700/50'
              }`}
            >
              {option.label}
            </button>
          ))}
        </nav>

        <main>
          {tab === 'targets' && <TargetsTab />}
          {tab === 'dashboard' && <Dashboard onQuickAddFood={() => setTab('add-food')} />}
          {tab === 'add-food' && (
            <AddFoodScreen
              onAdded={() => setTab('diary')}
              onAddCustomFood={() => setTab('custom-foods')}
            />
          )}
          {tab === 'diary' && <DiaryView />}
          {tab === 'meals' && <MealsView />}
          {tab === 'custom-foods' && <CustomFoodsView />}
        </main>

        <Disclaimer />
      </div>
    </div>
  )
}

function App() {
  return (
    <AppStateProvider>
      <AppShell />
    </AppStateProvider>
  )
}

export default App
