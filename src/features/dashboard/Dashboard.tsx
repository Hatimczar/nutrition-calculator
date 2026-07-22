import { useMemo } from 'react'
import { useAppState } from '../../state/AppStateContext'
import { calculateDailyTotals, calculateRemainingTargets } from '../../domain/calculations/dailyTotals'
import { ProgressBar } from '../../components/ProgressBar'
import { EmptyState } from '../../components/EmptyState'
import { formatDateKeyForDisplay } from '../../utils/dates'

type DashboardProps = {
  onQuickAddFood: () => void
}

export function Dashboard({ onQuickAddFood }: DashboardProps) {
  const { targets, diaryEntries, selectedDateKey } = useAppState()

  const remaining = useMemo(() => {
    if (!targets) return null
    const consumed = calculateDailyTotals(diaryEntries)
    return calculateRemainingTargets(targets, consumed)
  }, [targets, diaryEntries])

  if (!targets) {
    return (
      <div className="flex flex-col gap-4">
        <EmptyState
          title="Set your daily targets first"
          description="Go to the Targets tab and enter your body weight to unlock the dashboard."
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          {formatDateKeyForDisplay(selectedDateKey)}
        </h2>
        <button
          type="button"
          onClick={onQuickAddFood}
          className="min-h-[44px] rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
        >
          Quick Add Food
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="grid gap-6 sm:grid-cols-2">
          <ProgressBar
            label="Calories"
            consumedText={`${remaining!.calories.consumed.toLocaleString()}`}
            targetText={`${remaining!.calories.target.toLocaleString()} kcal`}
            percent={remaining!.calories.percentConsumed}
            isOverTarget={remaining!.calories.isOverTarget}
            overText={`Exceeded by ${remaining!.calories.exceededBy.toLocaleString()} kcal`}
          />
          <ProgressBar
            label="Protein"
            consumedText={`${remaining!.proteinGrams.consumed}`}
            targetText={`${remaining!.proteinGrams.target} g`}
            percent={remaining!.proteinGrams.percentConsumed}
            isOverTarget={remaining!.proteinGrams.isOverTarget}
            overText={`Exceeded by ${remaining!.proteinGrams.exceededBy} g`}
          />
          <ProgressBar
            label="Carbohydrates"
            consumedText={`${remaining!.carbohydratesGrams.consumed}`}
            targetText={`${remaining!.carbohydratesGrams.target} g`}
            percent={remaining!.carbohydratesGrams.percentConsumed}
            isOverTarget={remaining!.carbohydratesGrams.isOverTarget}
            overText={`Exceeded by ${remaining!.carbohydratesGrams.exceededBy} g`}
          />
          <ProgressBar
            label="Fat"
            consumedText={`${remaining!.fatGrams.consumed}`}
            targetText={`${remaining!.fatGrams.target} g`}
            percent={remaining!.fatGrams.percentConsumed}
            isOverTarget={remaining!.fatGrams.isOverTarget}
            overText={`Exceeded by ${remaining!.fatGrams.exceededBy} g`}
          />
          <ProgressBar
            label="Fiber"
            consumedText={`${remaining!.fiberGrams.consumed}`}
            targetText={`${remaining!.fiberGrams.target} g`}
            percent={remaining!.fiberGrams.percentConsumed}
            isOverTarget={remaining!.fiberGrams.isOverTarget}
            overText={`Exceeded by ${remaining!.fiberGrams.exceededBy} g`}
          />
          <ProgressBar
            label="Water"
            consumedText={`${remaining!.waterLitres.consumed}`}
            targetText={`${remaining!.waterLitres.target} L`}
            percent={remaining!.waterLitres.percentConsumed}
            isOverTarget={remaining!.waterLitres.isOverTarget}
            overText={`Exceeded by ${remaining!.waterLitres.exceededBy} L`}
          />
        </div>
        <p className="mt-5 text-xs text-slate-400 dark:text-slate-500">
          Water intake isn't logged in the diary yet, so it always shows as not-yet-consumed.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <RemainingCard label="Remaining calories" value={`${remaining!.calories.remaining.toLocaleString()} kcal`} exceeded={remaining!.calories.isOverTarget} exceededBy={`${remaining!.calories.exceededBy.toLocaleString()} kcal`} />
        <RemainingCard label="Remaining protein" value={`${remaining!.proteinGrams.remaining} g`} exceeded={remaining!.proteinGrams.isOverTarget} exceededBy={`${remaining!.proteinGrams.exceededBy} g`} />
        <RemainingCard label="Remaining carbohydrates" value={`${remaining!.carbohydratesGrams.remaining} g`} exceeded={remaining!.carbohydratesGrams.isOverTarget} exceededBy={`${remaining!.carbohydratesGrams.exceededBy} g`} />
        <RemainingCard label="Remaining fat" value={`${remaining!.fatGrams.remaining} g`} exceeded={remaining!.fatGrams.isOverTarget} exceededBy={`${remaining!.fatGrams.exceededBy} g`} />
        <RemainingCard label="Remaining fiber" value={`${remaining!.fiberGrams.remaining} g`} exceeded={remaining!.fiberGrams.isOverTarget} exceededBy={`${remaining!.fiberGrams.exceededBy} g`} />
      </div>
    </div>
  )
}

function RemainingCard({
  label,
  value,
  exceeded,
  exceededBy,
}: {
  label: string
  value: string
  exceeded: boolean
  exceededBy: string
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      {exceeded ? (
        <p className="mt-1.5 text-xl font-semibold text-amber-600 dark:text-amber-400">
          Exceeded by {exceededBy}
        </p>
      ) : (
        <p className="mt-1.5 text-xl font-semibold text-slate-900 dark:text-slate-50">{value}</p>
      )}
    </div>
  )
}
