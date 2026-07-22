import { NutritionResult } from '../types/nutrition'

type MacroSummaryProps = {
  result: NutritionResult
}

export function MacroSummary({ result }: MacroSummaryProps) {
  const rows = [
    { label: 'Protein calories', value: result.proteinCalories },
    { label: 'Fat calories', value: result.fatCalories },
    { label: 'Carbohydrate calories', value: result.carbohydrateCalories },
  ]

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
        Macro Summary
      </h3>
      <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-700">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between py-2.5 text-sm">
            <span className="text-slate-600 dark:text-slate-300">{row.label}</span>
            <span className="font-medium text-slate-900 dark:text-slate-50">
              {row.value.toLocaleString()} kcal
            </span>
          </div>
        ))}
        <div className="flex items-center justify-between pt-3 text-sm">
          <span className="font-semibold text-slate-900 dark:text-slate-50">
            Total calculated calories
          </span>
          <span className="font-semibold text-slate-900 dark:text-slate-50">
            {(
              result.proteinCalories +
              result.fatCalories +
              result.carbohydrateCalories
            ).toLocaleString()}{' '}
            kcal
          </span>
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
        Target: {result.calories.toLocaleString()} kcal. Small differences are expected due to
        rounding.
      </p>
    </div>
  )
}
