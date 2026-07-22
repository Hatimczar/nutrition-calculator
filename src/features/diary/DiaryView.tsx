import { useMemo, useState } from 'react'
import { useAppState } from '../../state/AppStateContext'
import { MEAL_TYPES } from '../../types/diary'
import { calculateDailyTotals } from '../../domain/calculations/dailyTotals'
import { DateSelector } from './DateSelector'
import { MealSection } from './MealSection'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { secondaryButtonClass } from '../../components/formStyles'

export function DiaryView() {
  const {
    selectedDateKey,
    setSelectedDateKey,
    diaryEntries,
    editEntry,
    removeEntry,
    moveEntry,
    duplicateEntry,
    copyYesterday,
    clearDay,
  } = useAppState()

  const [confirmingClear, setConfirmingClear] = useState(false)

  const totals = useMemo(() => calculateDailyTotals(diaryEntries), [diaryEntries])

  return (
    <div className="flex flex-col gap-5">
      <DateSelector dateKey={selectedDateKey} onChange={setSelectedDateKey} />

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={copyYesterday} className={secondaryButtonClass}>
          Copy yesterday's diary
        </button>
        <button
          type="button"
          onClick={() => setConfirmingClear(true)}
          className="min-h-[48px] rounded-xl border border-red-200 px-6 py-3 text-base font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          Delete this day
        </button>
      </div>

      <div className="grid gap-4">
        {MEAL_TYPES.map((mealType) => (
          <MealSection
            key={mealType}
            mealType={mealType}
            entries={diaryEntries.filter((entry) => entry.mealType === mealType)}
            totals={totals.byMeal[mealType]}
            onEdit={editEntry}
            onDelete={removeEntry}
            onMove={moveEntry}
            onDuplicate={duplicateEntry}
          />
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">Daily total</h3>
        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
          <Total label="Calories" value={`${totals.calories} kcal`} />
          <Total label="Protein" value={`${totals.proteinGrams} g`} />
          <Total label="Carbs" value={`${totals.carbohydratesGrams} g`} />
          <Total label="Fat" value={`${totals.fatGrams} g`} />
          <Total label="Fiber" value={`${totals.fiberGrams} g`} />
        </div>
      </div>

      <ConfirmDialog
        open={confirmingClear}
        title="Delete this day's entries?"
        message="This removes every logged food for this date. This cannot be undone."
        confirmLabel="Delete day"
        onConfirm={() => {
          clearDay()
          setConfirmingClear(false)
        }}
        onCancel={() => setConfirmingClear(false)}
      />
    </div>
  )
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400 dark:text-slate-500">{label}</p>
      <p className="font-semibold text-slate-900 dark:text-slate-50">{value}</p>
    </div>
  )
}
