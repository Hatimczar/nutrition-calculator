import { useState } from 'react'
import { useAppState } from '../../state/AppStateContext'
import { SavedMeal } from '../../types/meal'
import { MealForm } from './MealForm'
import { AddMealToDiary } from './AddMealToDiary'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { EmptyState } from '../../components/EmptyState'
import { cardClass, secondaryButtonClass } from '../../components/formStyles'

export function MealsView() {
  const { meals, saveMealItem, removeMeal } = useAppState()
  const [creating, setCreating] = useState(false)
  const [editingMeal, setEditingMeal] = useState<SavedMeal | null>(null)
  const [addingMealId, setAddingMealId] = useState<string | null>(null)
  const [deletingMealId, setDeletingMealId] = useState<string | null>(null)

  if (creating || editingMeal) {
    return (
      <MealForm
        initialMeal={editingMeal ?? undefined}
        onSave={(meal) => {
          saveMealItem(meal)
          setCreating(false)
          setEditingMeal(null)
        }}
        onCancel={() => {
          setCreating(false)
          setEditingMeal(null)
        }}
      />
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Saved Meals</h2>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="min-h-[44px] rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
        >
          + Create meal
        </button>
      </div>

      {meals.length === 0 ? (
        <EmptyState
          title="No saved meals yet."
          description="Create a reusable meal from multiple ingredients, like a chicken and rice bowl."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {meals.map((meal) => (
            <div key={meal.id} className={cardClass}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    {meal.name}
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    {meal.ingredients.length} ingredients · {meal.totalWeightGrams} g total ·{' '}
                    {meal.servings} serving{meal.servings === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingMeal(meal)}
                    className="min-h-[36px] rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700/50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingMealId(meal.id)}
                    className="min-h-[36px] rounded-lg border border-red-200 px-3 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-900 sm:grid-cols-5">
                <Stat label="Calories" value={`${meal.totalCalories} kcal`} />
                <Stat label="Protein" value={`${meal.totalProteinGrams} g`} />
                <Stat label="Carbs" value={`${meal.totalCarbohydratesGrams} g`} />
                <Stat label="Fat" value={`${meal.totalFatGrams} g`} />
                <Stat label="Fiber" value={`${meal.totalFiberGrams} g`} />
              </div>

              {addingMealId === meal.id ? (
                <div className="mt-4">
                  <AddMealToDiary
                    meal={meal}
                    onDone={() => setAddingMealId(null)}
                    onCancel={() => setAddingMealId(null)}
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddingMealId(meal.id)}
                  className={`${secondaryButtonClass} mt-4 w-full`}
                >
                  Add to Diary
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingMealId)}
        title="Delete this saved meal?"
        message="This removes the meal recipe. Diary entries already logged from it are not affected."
        confirmLabel="Delete meal"
        onConfirm={() => {
          if (deletingMealId) removeMeal(deletingMealId)
          setDeletingMealId(null)
        }}
        onCancel={() => setDeletingMealId(null)}
      />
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
