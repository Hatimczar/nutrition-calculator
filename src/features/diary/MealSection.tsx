import { FoodDiaryEntry, MealType } from '../../types/diary'
import { DiaryEntryRow } from './DiaryEntryRow'
import { EmptyState } from '../../components/EmptyState'

type MealTotals = {
  calories: number
  proteinGrams: number
  carbohydratesGrams: number
  fatGrams: number
  fiberGrams: number
}

type MealSectionProps = {
  mealType: MealType
  entries: FoodDiaryEntry[]
  totals: MealTotals
  onEdit: (entry: FoodDiaryEntry) => void
  onDelete: (entryId: string) => void
  onMove: (entryId: string, mealType: MealType) => void
  onDuplicate: (entryId: string) => void
}

export function MealSection({
  mealType,
  entries,
  totals,
  onEdit,
  onDelete,
  onMove,
  onDuplicate,
}: MealSectionProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-700">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">{mealType}</h3>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {totals.calories} kcal
        </span>
      </div>

      {entries.length === 0 ? (
        <div className="p-4">
          <EmptyState title={`No foods logged for ${mealType.toLowerCase()} yet.`} />
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {entries.map((entry) => (
            <DiaryEntryRow
              key={entry.id}
              entry={entry}
              onEdit={onEdit}
              onDelete={onDelete}
              onMove={onMove}
              onDuplicate={onDuplicate}
            />
          ))}
        </div>
      )}
    </div>
  )
}
