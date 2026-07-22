import { MEAL_TYPES, MealType } from '../types/diary'

type MealTypeSelectProps = {
  value: MealType
  onChange: (value: MealType) => void
  id?: string
}

export function MealTypeSelect({ value, onChange, id = 'meal-type' }: MealTypeSelectProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
        Meal
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as MealType)}
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-50 dark:focus:border-slate-300 dark:focus:ring-slate-700"
      >
        {MEAL_TYPES.map((meal) => (
          <option key={meal} value={meal}>
            {meal}
          </option>
        ))}
      </select>
    </div>
  )
}
