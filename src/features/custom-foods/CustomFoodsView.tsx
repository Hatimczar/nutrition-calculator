import { useMemo, useState } from 'react'
import { useAppState } from '../../state/AppStateContext'
import { FoodItem } from '../../types/food'
import { CustomFoodForm } from './CustomFoodForm'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { EmptyState } from '../../components/EmptyState'
import { fieldInputClass } from '../../components/formStyles'

export function CustomFoodsView() {
  const { foods, saveFood, removeFood } = useAppState()
  const [creating, setCreating] = useState(false)
  const [editingFood, setEditingFood] = useState<FoodItem | null>(null)
  const [deletingFoodId, setDeletingFoodId] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const customFoods = useMemo(() => foods.filter((food) => food.isCustom), [foods])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return customFoods
    return customFoods.filter(
      (food) =>
        food.name.toLowerCase().includes(normalized) ||
        food.brand?.toLowerCase().includes(normalized) ||
        food.category?.toLowerCase().includes(normalized),
    )
  }, [customFoods, query])

  if (creating || editingFood) {
    return (
      <CustomFoodForm
        initialFood={editingFood ?? undefined}
        onSave={(food) => {
          saveFood(food)
          setCreating(false)
          setEditingFood(null)
        }}
        onCancel={() => {
          setCreating(false)
          setEditingFood(null)
        }}
      />
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Custom Foods</h2>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="min-h-[44px] rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
        >
          + Create food
        </button>
      </div>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search your custom foods"
        className={fieldInputClass(false)}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title={customFoods.length === 0 ? 'No custom foods yet.' : 'No foods matched your search.'}
          description={
            customFoods.length === 0
              ? 'Create your own food with its per-100g nutrition values.'
              : undefined
          }
        />
      ) : (
        <ul className="flex flex-col divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800">
          {filtered.map((food) => (
            <li key={food.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-50">{food.name}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  {food.caloriesPer100g} kcal · {food.proteinPer100g}g protein · {food.carbohydratesPer100g}
                  g carbs · {food.fatPer100g}g fat · {food.fiberPer100g}g fiber (per 100 g)
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingFood(food)}
                  className="min-h-[36px] rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700/50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingFoodId(food.id)}
                  className="min-h-[36px] rounded-lg border border-red-200 px-3 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(deletingFoodId)}
        title="Delete this custom food?"
        message="Diary entries already logged with it keep their recorded values."
        confirmLabel="Delete food"
        onConfirm={() => {
          if (deletingFoodId) removeFood(deletingFoodId)
          setDeletingFoodId(null)
        }}
        onCancel={() => setDeletingFoodId(null)}
      />
    </div>
  )
}
