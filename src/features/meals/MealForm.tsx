import { useMemo, useState } from 'react'
import { FoodItem } from '../../types/food'
import { SavedMeal, SavedMealIngredient } from '../../types/meal'
import { FoodSearch } from '../food-search/FoodSearch'
import { buildMealIngredientTotals, calculateFoodNutrition } from '../../domain/calculations/foodNutrition'
import { parseNonNegativeNumber, validateFoodName, validateServings } from '../../utils/foodValidation'
import { generateId } from '../../utils/id'
import { getFoodById } from '../../data/repositories/foodRepository'
import {
  cardClass,
  fieldErrorClass,
  fieldInputClass,
  fieldLabelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../components/formStyles'

type MealFormProps = {
  initialMeal?: SavedMeal
  onSave: (meal: SavedMeal) => void
  onCancel: () => void
}

export function MealForm({ initialMeal, onSave, onCancel }: MealFormProps) {
  const [name, setName] = useState(initialMeal?.name ?? '')
  const [servingsInput, setServingsInput] = useState(String(initialMeal?.servings ?? 1))
  const [ingredients, setIngredients] = useState<SavedMealIngredient[]>(
    initialMeal?.ingredients ?? [],
  )
  const [pickingFood, setPickingFood] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const totals = useMemo(() => buildMealIngredientTotals(ingredients), [ingredients])
  const servingsValidation = useMemo(() => validateServings(servingsInput), [servingsInput])

  const perServing = useMemo(() => {
    if (!servingsValidation.valid || ingredients.length === 0) return null
    return {
      calories: Math.round(totals.calories / servingsValidation.value),
      proteinGrams: Math.round((totals.proteinGrams / servingsValidation.value) * 10) / 10,
      carbohydratesGrams:
        Math.round((totals.carbohydratesGrams / servingsValidation.value) * 10) / 10,
      fatGrams: Math.round((totals.fatGrams / servingsValidation.value) * 10) / 10,
      fiberGrams: Math.round((totals.fiberGrams / servingsValidation.value) * 10) / 10,
    }
  }, [totals, servingsValidation, ingredients.length])

  const addIngredientFromFood = (food: FoodItem) => {
    const nutrition = calculateFoodNutrition(food, 100)
    setIngredients((prev) => [
      ...prev,
      {
        id: generateId(),
        foodId: food.id,
        foodName: food.name,
        amountGrams: 100,
        calories: nutrition.calories,
        proteinGrams: nutrition.proteinGrams,
        carbohydratesGrams: nutrition.carbohydratesGrams,
        fatGrams: nutrition.fatGrams,
        fiberGrams: nutrition.fiberGrams,
      },
    ])
    setPickingFood(false)
  }

  // Recomputes the ingredient's nutrients when its gram amount changes. If it
  // was added from a known food, re-derive from that food's per-100g values
  // (exact); otherwise scale proportionally from its current stored values.
  const updateIngredientAmount = (id: string, amountGrams: number) => {
    setIngredients((prev) =>
      prev.map((ingredient) => {
        if (ingredient.id !== id) return ingredient

        const sourceFood = ingredient.foodId ? getFoodById(ingredient.foodId) : undefined

        if (sourceFood) {
          const nutrition = calculateFoodNutrition(sourceFood, amountGrams)
          return { ...ingredient, amountGrams, ...nutrition }
        }

        const scale = amountGrams / (ingredient.amountGrams || amountGrams)
        return {
          ...ingredient,
          amountGrams,
          calories: Math.round(ingredient.calories * scale),
          proteinGrams: Math.round(ingredient.proteinGrams * scale * 10) / 10,
          carbohydratesGrams: Math.round(ingredient.carbohydratesGrams * scale * 10) / 10,
          fatGrams: Math.round(ingredient.fatGrams * scale * 10) / 10,
          fiberGrams: Math.round(ingredient.fiberGrams * scale * 10) / 10,
        }
      }),
    )
  }

  const removeIngredient = (id: string) => {
    setIngredients((prev) => prev.filter((ingredient) => ingredient.id !== id))
  }

  const handleSave = () => {
    const nextErrors: Record<string, string> = {}
    const nameError = validateFoodName(name)
    if (nameError) nextErrors.name = nameError
    if (!servingsValidation.valid) nextErrors.servings = servingsValidation.error
    if (ingredients.length === 0) nextErrors.ingredients = 'Add at least one ingredient.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setErrors({})

    const finalTotals = buildMealIngredientTotals(ingredients)

    onSave({
      id: initialMeal?.id ?? generateId(),
      name: name.trim(),
      servings: (servingsValidation as { valid: true; value: number }).value,
      ingredients,
      totalWeightGrams: finalTotals.totalWeightGrams,
      totalCalories: finalTotals.calories,
      totalProteinGrams: finalTotals.proteinGrams,
      totalCarbohydratesGrams: finalTotals.carbohydratesGrams,
      totalFatGrams: finalTotals.fatGrams,
      totalFiberGrams: finalTotals.fiberGrams,
      createdAt: initialMeal?.createdAt ?? new Date().toISOString(),
    })
  }

  return (
    <div className={cardClass}>
      <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-50">
        {initialMeal ? 'Edit meal' : 'Create meal'}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={fieldLabelClass}>Meal name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={fieldInputClass(Boolean(errors.name))}
            placeholder="e.g. Chicken and Rice Meal"
          />
          {errors.name && <p className={fieldErrorClass}>{errors.name}</p>}
        </div>
        <div>
          <label className={fieldLabelClass}>Servings in this recipe</label>
          <input
            type="text"
            inputMode="decimal"
            value={servingsInput}
            onChange={(e) => setServingsInput(e.target.value)}
            className={fieldInputClass(Boolean(errors.servings))}
          />
          {errors.servings && <p className={fieldErrorClass}>{errors.servings}</p>}
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">Ingredients</h3>
          <button
            type="button"
            onClick={() => setPickingFood((prev) => !prev)}
            className="text-sm font-medium text-slate-600 underline-offset-2 hover:underline dark:text-slate-300"
          >
            {pickingFood ? 'Close search' : '+ Add ingredient'}
          </button>
        </div>

        {errors.ingredients && <p className={`${fieldErrorClass} mb-2`}>{errors.ingredients}</p>}

        {pickingFood && (
          <div className="mb-4">
            <FoodSearch onSelectFood={addIngredientFromFood} />
          </div>
        )}

        {ingredients.length === 0 ? (
          <p className="text-sm text-slate-400 dark:text-slate-500">No ingredients added yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-700 dark:border-slate-700">
            {ingredients.map((ingredient) => (
              <li key={ingredient.id} className="flex items-center gap-3 px-3 py-2.5">
                <span className="flex-1 text-sm text-slate-700 dark:text-slate-200">
                  {ingredient.foodName}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={ingredient.amountGrams}
                  onChange={(e) => {
                    const validation = parseNonNegativeNumber(e.target.value, {
                      label: 'Amount',
                      allowZero: false,
                      max: 5000,
                    })
                    if (validation.valid) updateIngredientAmount(ingredient.id, validation.value)
                  }}
                  className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-900"
                  aria-label={`Amount of ${ingredient.foodName} in grams`}
                />
                <span className="text-xs text-slate-400 dark:text-slate-500">g</span>
                <span className="w-16 text-right text-xs text-slate-500 dark:text-slate-400">
                  {ingredient.calories} kcal
                </span>
                <button
                  type="button"
                  onClick={() => removeIngredient(ingredient.id)}
                  aria-label={`Remove ${ingredient.foodName}`}
                  className="text-sm font-medium text-red-600 hover:underline dark:text-red-400"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {ingredients.length > 0 && (
        <div className="mt-5 flex flex-col gap-3">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
              Recipe total ({totals.totalWeightGrams} g)
            </p>
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-900 sm:grid-cols-5">
              <Stat label="Calories" value={`${totals.calories} kcal`} />
              <Stat label="Protein" value={`${totals.proteinGrams} g`} />
              <Stat label="Carbs" value={`${totals.carbohydratesGrams} g`} />
              <Stat label="Fat" value={`${totals.fatGrams} g`} />
              <Stat label="Fiber" value={`${totals.fiberGrams} g`} />
            </div>
          </div>
          {perServing && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Per serving
              </p>
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-900 sm:grid-cols-5">
                <Stat label="Calories" value={`${perServing.calories} kcal`} />
                <Stat label="Protein" value={`${perServing.proteinGrams} g`} />
                <Stat label="Carbs" value={`${perServing.carbohydratesGrams} g`} />
                <Stat label="Fat" value={`${perServing.fatGrams} g`} />
                <Stat label="Fiber" value={`${perServing.fiberGrams} g`} />
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-6 flex gap-3">
        <button type="button" onClick={handleSave} className={`${primaryButtonClass} flex-1`}>
          Save meal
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
