import { useState } from 'react'
import { SavedFoodEntry } from './SavedFoodEntry'
import { AddFoodForm } from './AddFoodForm'
import { PackagedFoodForm } from './PackagedFoodForm'

type Mode = 'saved' | 'manual' | 'packaged'

const MODES: { id: Mode; label: string }[] = [
  { id: 'saved', label: 'Saved Food' },
  { id: 'manual', label: 'Manual Entry' },
  { id: 'packaged', label: 'Nutrition Label' },
]

type AddFoodScreenProps = {
  onAdded: () => void
  onAddCustomFood: () => void
}

export function AddFoodScreen({ onAdded, onAddCustomFood }: AddFoodScreenProps) {
  const [mode, setMode] = useState<Mode>('saved')

  return (
    <div className="flex flex-col gap-5">
      <div className="flex gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {MODES.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setMode(option.id)}
            className={`min-h-[40px] flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
              mode === option.id
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {mode === 'saved' && <SavedFoodEntry onAdded={onAdded} onAddCustomFood={onAddCustomFood} />}
      {mode === 'manual' && <AddFoodForm onAdded={onAdded} />}
      {mode === 'packaged' && <PackagedFoodForm onAdded={onAdded} />}
    </div>
  )
}
