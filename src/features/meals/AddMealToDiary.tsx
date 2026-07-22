import { useMemo, useState } from 'react'
import { SavedMeal } from '../../types/meal'
import { MealType } from '../../types/diary'
import { MealTypeSelect } from '../../components/MealTypeSelect'
import {
  calculatePartialMeal,
  calculatePartialMealByGrams,
} from '../../domain/calculations/foodNutrition'
import { validatePortionPercent, parseNonNegativeNumber } from '../../utils/foodValidation'
import { useAppState } from '../../state/AppStateContext'
import {
  fieldErrorClass,
  fieldInputClass,
  fieldLabelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../components/formStyles'

type PortionMode = 'full' | 'percent' | 'grams'

type AddMealToDiaryProps = {
  meal: SavedMeal
  onDone: () => void
  onCancel: () => void
}

export function AddMealToDiary({ meal, onDone, onCancel }: AddMealToDiaryProps) {
  const { addEntry } = useAppState()
  const [mode, setMode] = useState<PortionMode>('full')
  const [percentInput, setPercentInput] = useState('100')
  const [gramsInput, setGramsInput] = useState(String(meal.totalWeightGrams))
  const [mealType, setMealType] = useState<MealType>('Lunch')
  const [error, setError] = useState<string | null>(null)

  const preview = useMemo(() => {
    if (mode === 'full') {
      return {
        calories: meal.totalCalories,
        proteinGrams: meal.totalProteinGrams,
        carbohydratesGrams: meal.totalCarbohydratesGrams,
        fatGrams: meal.totalFatGrams,
        fiberGrams: meal.totalFiberGrams,
        amountGrams: meal.totalWeightGrams,
      }
    }
    if (mode === 'percent') {
      const validation = validatePortionPercent(percentInput)
      if (!validation.valid) return null
      const result = calculatePartialMeal(meal, validation.value)
      return { ...result, amountGrams: Math.round((meal.totalWeightGrams * validation.value) / 100) }
    }
    const validation = parseNonNegativeNumber(gramsInput, {
      label: 'Amount consumed',
      allowZero: false,
      max: meal.totalWeightGrams * 5 || 5000,
    })
    if (!validation.valid) return null
    const result = calculatePartialMealByGrams(meal, validation.value)
    return { ...result, amountGrams: validation.value }
  }, [mode, percentInput, gramsInput, meal])

  const handleAdd = () => {
    if (!preview) {
      if (mode === 'percent') {
        const validation = validatePortionPercent(percentInput)
        setError(validation.valid ? null : validation.error)
      } else if (mode === 'grams') {
        const validation = parseNonNegativeNumber(gramsInput, {
          label: 'Amount consumed',
          allowZero: false,
        })
        setError(validation.valid ? null : validation.error)
      }
      return
    }
    setError(null)

    addEntry({
      foodName: meal.name,
      amountGrams: preview.amountGrams,
      calories: preview.calories,
      proteinGrams: preview.proteinGrams,
      carbohydratesGrams: preview.carbohydratesGrams,
      fatGrams: preview.fatGrams,
      fiberGrams: preview.fiberGrams,
      mealType,
    })
    onDone()
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900">
      <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
        Add "{meal.name}" to diary
      </h4>

      <div className="mb-4 flex gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {(
          [
            { id: 'full', label: 'Full meal' },
            { id: 'percent', label: 'Portion %' },
            { id: 'grams', label: 'Grams eaten' },
          ] as { id: PortionMode; label: string }[]
        ).map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setMode(option.id)}
            className={`min-h-[36px] flex-1 rounded-lg px-2 text-xs font-semibold transition ${
              mode === option.id
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {mode === 'percent' && (
          <div>
            <label className={fieldLabelClass}>Portion (%)</label>
            <input
              type="text"
              inputMode="decimal"
              value={percentInput}
              onChange={(e) => setPercentInput(e.target.value)}
              className={fieldInputClass(Boolean(error))}
            />
          </div>
        )}
        {mode === 'grams' && (
          <div>
            <label className={fieldLabelClass}>Amount eaten (g)</label>
            <input
              type="text"
              inputMode="decimal"
              value={gramsInput}
              onChange={(e) => setGramsInput(e.target.value)}
              className={fieldInputClass(Boolean(error))}
            />
          </div>
        )}
        <MealTypeSelect value={mealType} onChange={setMealType} id={`meal-type-${meal.id}`} />
      </div>
      {error && <p className={fieldErrorClass}>{error}</p>}

      {preview && (
        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-white p-4 text-sm dark:bg-slate-800 sm:grid-cols-5">
          <Stat label="Calories" value={`${preview.calories} kcal`} />
          <Stat label="Protein" value={`${preview.proteinGrams} g`} />
          <Stat label="Carbs" value={`${preview.carbohydratesGrams} g`} />
          <Stat label="Fat" value={`${preview.fatGrams} g`} />
          <Stat label="Fiber" value={`${preview.fiberGrams} g`} />
        </div>
      )}

      <div className="mt-4 flex gap-3">
        <button type="button" onClick={handleAdd} className={`${primaryButtonClass} flex-1`}>
          Add to Diary
        </button>
        <button type="button" onClick={onCancel} className={`${secondaryButtonClass} flex-1`}>
          Cancel
        </button>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400 dark:text-slate-500">{label}</p>
      <p className="font-semibold text-slate-900 dark:text-slate-50">{value}</p>
    </div>
  )
}
