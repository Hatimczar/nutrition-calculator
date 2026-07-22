import { FoodItem, RecentFoodEntry } from '../../types/food'
import { STARTER_FOODS } from '../seed/starterFoods'
import { readStorage, writeStorage } from '../local/storage'

const CUSTOM_FOODS_KEY = 'customFoods'
const RECENT_FOODS_KEY = 'recentFoods'
const VERSION = 1
const MAX_RECENT_FOODS = 20

function loadCustomFoods(): FoodItem[] {
  return readStorage<FoodItem[]>(CUSTOM_FOODS_KEY, VERSION, [])
}

function persistCustomFoods(foods: FoodItem[]): void {
  writeStorage(CUSTOM_FOODS_KEY, VERSION, foods)
}

function loadRecentFoods(): RecentFoodEntry[] {
  return readStorage<RecentFoodEntry[]>(RECENT_FOODS_KEY, VERSION, [])
}

function persistRecentFoods(entries: RecentFoodEntry[]): void {
  writeStorage(RECENT_FOODS_KEY, VERSION, entries)
}

export function getAllFoods(): FoodItem[] {
  return [...STARTER_FOODS, ...loadCustomFoods()]
}

export function getCustomFoods(): FoodItem[] {
  return loadCustomFoods()
}

export function getFoodById(id: string): FoodItem | undefined {
  return getAllFoods().find((food) => food.id === id)
}

export function saveCustomFood(food: FoodItem): void {
  const existing = loadCustomFoods()
  const index = existing.findIndex((item) => item.id === food.id)

  if (index >= 0) {
    const next = [...existing]
    next[index] = food
    persistCustomFoods(next)
  } else {
    persistCustomFoods([...existing, food])
  }
}

export function deleteCustomFood(id: string): void {
  persistCustomFoods(loadCustomFoods().filter((food) => food.id !== id))
  persistRecentFoods(loadRecentFoods().filter((entry) => entry.foodId !== id))
}

export function recordFoodUsed(foodId: string): void {
  const entries = loadRecentFoods().filter((entry) => entry.foodId !== foodId)
  entries.unshift({ foodId, lastUsedAt: new Date().toISOString() })
  persistRecentFoods(entries.slice(0, MAX_RECENT_FOODS))
}

export function getRecentFoods(limit = 8): FoodItem[] {
  const foodsById = new Map(getAllFoods().map((food) => [food.id, food]))

  return loadRecentFoods()
    .map((entry) => foodsById.get(entry.foodId))
    .filter((food): food is FoodItem => Boolean(food))
    .slice(0, limit)
}

// Case-insensitive, whitespace-trimmed match on name/brand/category.
// Recently used foods are surfaced first when the query is empty.
export function searchFoods(query: string): FoodItem[] {
  const normalized = query.trim().toLowerCase()
  const allFoods = getAllFoods()

  if (normalized.length === 0) {
    const recent = getRecentFoods()
    const recentIds = new Set(recent.map((food) => food.id))
    return [...recent, ...allFoods.filter((food) => !recentIds.has(food.id))]
  }

  return allFoods.filter((food) => {
    return (
      food.name.toLowerCase().includes(normalized) ||
      food.brand?.toLowerCase().includes(normalized) ||
      food.category?.toLowerCase().includes(normalized)
    )
  })
}
