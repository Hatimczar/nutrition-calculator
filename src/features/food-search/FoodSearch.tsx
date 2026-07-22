import { useMemo, useState } from 'react'
import { FoodItem } from '../../types/food'
import { searchFoods } from '../../data/repositories/foodRepository'
import { EmptyState } from '../../components/EmptyState'
import { fieldInputClass } from '../../components/formStyles'

type FoodSearchProps = {
  onSelectFood: (food: FoodItem) => void
  onAddCustomFood?: () => void
  refreshKey?: number
}

export function FoodSearch({ onSelectFood, onAddCustomFood, refreshKey }: FoodSearchProps) {
  const [query, setQuery] = useState('')

  // searchFoods is a pure, cheap array scan over ~20-100 items — safe to run
  // on every keystroke without debouncing. refreshKey forces recompute when
  // custom foods change elsewhere.
  const results = useMemo(() => searchFoods(query), [query, refreshKey])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search foods by name, brand, or category"
          className={`${fieldInputClass(false)} flex-1`}
          aria-label="Search foods"
        />
        {onAddCustomFood && (
          <button
            type="button"
            onClick={onAddCustomFood}
            className="min-h-[48px] whitespace-nowrap rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            + Add custom food
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <EmptyState
          title="No foods matched your search."
          description="Try a different name, brand, or add it as a custom food."
        />
      ) : (
        <ul className="flex flex-col divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800">
          {results.map((food) => (
            <li key={food.id}>
              <button
                type="button"
                onClick={() => onSelectFood(food)}
                className="flex w-full min-h-[56px] items-center justify-between px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-700/50"
              >
                <span>
                  <span className="block text-sm font-medium text-slate-900 dark:text-slate-50">
                    {food.name}
                    {food.isCustom && (
                      <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500 dark:bg-slate-700 dark:text-slate-300">
                        Custom
                      </span>
                    )}
                  </span>
                  {(food.brand || food.category) && (
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      {[food.brand, food.category].filter(Boolean).join(' · ')}
                    </span>
                  )}
                </span>
                <span className="whitespace-nowrap text-xs text-slate-400 dark:text-slate-500">
                  {food.caloriesPer100g} kcal / 100g
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
