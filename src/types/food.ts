// A food item defined per 100 g. Starter database entries are approximate;
// custom foods entered by the user carry the same shape.
export type FoodItem = {
  id: string
  name: string
  brand?: string
  category?: string
  servingDescription?: string
  caloriesPer100g: number
  proteinPer100g: number
  carbohydratesPer100g: number
  fatPer100g: number
  fiberPer100g: number
  isCustom: boolean
}

// Nutrition as printed on a packaged-food label, per serving.
export type NutritionPerServing = {
  servingSizeGrams: number
  caloriesPerServing: number
  proteinPerServing: number
  carbohydratesPerServing: number
  fatPerServing: number
  fiberPerServing: number
}

export type FoodNutritionResult = {
  calories: number
  proteinGrams: number
  carbohydratesGrams: number
  fatGrams: number
  fiberGrams: number
}

export type RecentFoodEntry = {
  foodId: string
  lastUsedAt: string
}
