import { useMemo, useState } from 'react'
import { FoodItem } from '../../types/food'
import { MealType } from '../../types/diary'
import { FoodSearch } from '../food-search/FoodSearch'
import { calculateFoodNutrition } from '../../domain/calculations/foodNutrition'
import { parseNonNegativeNumber } from '../../utils/foodValidation'
import { MealTypeSelect } from '../../components/MealTypeSelect'
import { useAppState } from '../../state/AppStateContext'
import {
  cardClass,
  fieldErrorClass,
  fieldInputClass,
  fieldLabelClass,
  primaryButtonClass,
} from '../../components/formStyles'

type SavedFoodEntryProps = {
  onAddCustomFood: () => void
  onAdded: () => void
}

export function SavedFoodEntry({ onAddCustomFood, onAdded }: SavedFoodEntryProps) {
  const { addEntry } = useAppState()
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null)
  const [amountInput, setAmountInput] = useState('100')
  const [mealType, setMealType] = useState<MealType>('Breakfast')
  const [error, setError] = useState<string | null>(null)

  const amountValidation = useMemo(
    () => parseNonNegativeNumber(amountInput, { label: 'Amount eaten', allowZero: false, max: 5000 }),
    [amountInput],
  )

  const preview = useMemo(() => {
    if (!selectedFood || !amountValidation.valid) return null
    return calculateFoodNutrition(selectedFood, amountValidation.value)
  }, [selectedFood, amountValidation])

  if (!selectedFood) {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Choose a food</h2>
        <FoodSearch onSelectFood={setSelectedFood} onAddCustomFood={onAddCustomFood} />
      </div>
    )
  }

  const handleAdd = () => {
    if (!amountValidation.valid) {
      setError(amountValidation.error)
      return
    }
    if (!preview) return

    setError(null)
    addEntry(
      {
        foodId: selectedFood.id,
        foodName: selectedFood.name,
        brand: selectedFood.brand,
        amountGrams: amountValidation.value,
        calories: preview.calories,
        proteinGrams: preview.proteinGrams,
        carbohydratesGrams: preview.carbohydratesGrams,
        fatGrams: preview.fatGrams,
        fiberGrams: preview.fiberGrams,
        mealType,
      },
      selectedFood.id,
    )
    setSelectedFood(null)
    setAmountInput('100')
    onAdded()
  }

  return (
    <div className={cardClass}>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            {selectedFood.name}
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {selectedFood.caloriesPer100g} kcal per 100 g (approximate)
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSelectedFood(null)}
          className="text-sm font-medium text-slate-500 underline-offset-2 hover:underline dark:text-slate-400"
        >
          Change food
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="saved-amount" className={fieldLabelClass}>
            Amount eaten (g)
          </label>
          <input
            id="saved-amount"
            type="text"
            inputMode="decimal"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className={fieldInputClass(Boolean(error))}
          />
          {error && <p className={fieldErrorClass}>{error}</p>}
        </div>
        <MealTypeSelect value={mealType} onChange={setMealType} id="saved-meal-type" />
      </div>

      {preview && (
        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-900 sm:grid-cols-5">
          <PreviewStat label="Calories" value={`${preview.calories} kcal`} />
          <PreviewStat label="Protein" value={`${preview.proteinGrams} g`} />
          <PreviewStat label="Carbs" value={`${preview.carbohydratesGrams} g`} />
          <PreviewStat label="Fat" value={`${preview.fatGrams} g`} />
          <PreviewStat label="Fiber" value={`${preview.fiberGrams} g`} />
        </div>
      )}

      <button type="button" onClick={handleAdd} className={`${primaryButtonClass} mt-5 w-full`}>
        Add to Diary
      </button>
    </div>
  )
}

function PreviewStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400 dark:text-slate-500">{label}</p>
      <p className="font-semibold text-slate-900 dark:text-slate-50">{value}</p>
    </div>
  )
}
