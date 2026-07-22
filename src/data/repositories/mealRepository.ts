import { SavedMeal } from '../../types/meal'
import { readStorage, writeStorage } from '../local/storage'

const MEALS_KEY = 'meals'
const VERSION = 1

export function getSavedMeals(): SavedMeal[] {
  return readStorage<SavedMeal[]>(MEALS_KEY, VERSION, [])
}

function persistMeals(meals: SavedMeal[]): void {
  writeStorage(MEALS_KEY, VERSION, meals)
}

export function getMealById(id: string): SavedMeal | undefined {
  return getSavedMeals().find((meal) => meal.id === id)
}

export function saveMeal(meal: SavedMeal): void {
  const existing = getSavedMeals()
  const index = existing.findIndex((item) => item.id === meal.id)

  if (index >= 0) {
    const next = [...existing]
    next[index] = meal
    persistMeals(next)
  } else {
    persistMeals([...existing, meal])
  }
}

export function deleteMeal(id: string): void {
  persistMeals(getSavedMeals().filter((meal) => meal.id !== id))
}
