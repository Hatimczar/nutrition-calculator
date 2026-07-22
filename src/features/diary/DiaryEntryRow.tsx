import { useState } from 'react'
import { FoodDiaryEntry, MEAL_TYPES, MealType } from '../../types/diary'
import { parseNonNegativeNumber } from '../../utils/foodValidation'
import { fieldErrorClass, fieldInputClass } from '../../components/formStyles'

type DiaryEntryRowProps = {
  entry: FoodDiaryEntry
  onEdit: (entry: FoodDiaryEntry) => void
  onDelete: (entryId: string) => void
  onMove: (entryId: string, mealType: MealType) => void
  onDuplicate: (entryId: string) => void
}

export function DiaryEntryRow({ entry, onEdit, onDelete, onMove, onDuplicate }: DiaryEntryRowProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [amountInput, setAmountInput] = useState(String(entry.amountGrams))
  const [error, setError] = useState<string | null>(null)

  const handleSave = () => {
    const validation = parseNonNegativeNumber(amountInput, {
      label: 'Amount eaten',
      allowZero: false,
      max: 5000,
    })
    if (!validation.valid) {
      setError(validation.error)
      return
    }

    // Scale stored nutrients by the same density this entry was originally
    // logged at (nutrient / original grams), regardless of whether it came
    // from a food, a packaged label, or a meal portion.
    const scale = validation.value / entry.amountGrams

    onEdit({
      ...entry,
      amountGrams: validation.value,
      calories: Math.round(entry.calories * scale),
      proteinGrams: Math.round(entry.proteinGrams * scale * 10) / 10,
      carbohydratesGrams: Math.round(entry.carbohydratesGrams * scale * 10) / 10,
      fatGrams: Math.round(entry.fatGrams * scale * 10) / 10,
      fiberGrams: Math.round(entry.fiberGrams * scale * 10) / 10,
    })
    setError(null)
    setIsEditing(false)
  }

  return (
    <div className="flex flex-col gap-3 px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-50">
            {entry.foodName}
            {entry.brand && (
              <span className="ml-1.5 text-xs font-normal text-slate-400 dark:text-slate-500">
                {entry.brand}
              </span>
            )}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">{entry.amountGrams} g</p>
        </div>
        <div className="text-right text-xs text-slate-500 dark:text-slate-400">
          <p className="font-semibold text-slate-900 dark:text-slate-50">{entry.calories} kcal</p>
          <p>
            P {entry.proteinGrams}g · C {entry.carbohydratesGrams}g · F {entry.fatGrams}g · Fiber{' '}
            {entry.fiberGrams}g
          </p>
        </div>
      </div>

      {isEditing ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
          <div className="flex-1">
            <input
              type="text"
              inputMode="decimal"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className={fieldInputClass(Boolean(error))}
              aria-label="Amount eaten in grams"
            />
            {error && <p className={fieldErrorClass}>{error}</p>}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="min-h-[44px] rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white dark:bg-slate-100 dark:text-slate-900"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setIsEditing(false)
                setAmountInput(String(entry.amountGrams))
                setError(null)
              }}
              className="min-h-[44px] rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 dark:border-slate-600 dark:text-slate-200"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="min-h-[36px] rounded-lg border border-slate-300 px-3 font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700/50"
          >
            Edit amount
          </button>
          <button
            type="button"
            onClick={() => onDuplicate(entry.id)}
            className="min-h-[36px] rounded-lg border border-slate-300 px-3 font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700/50"
          >
            Duplicate
          </button>
          <select
            value={entry.mealType}
            onChange={(e) => onMove(entry.id, e.target.value as MealType)}
            aria-label="Move to another meal"
            className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2 text-xs font-medium text-slate-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300"
          >
            {MEAL_TYPES.map((meal) => (
              <option key={meal} value={meal}>
                Move to {meal}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onDelete(entry.id)}
            className="min-h-[36px] rounded-lg border border-red-200 px-3 font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  )
}
