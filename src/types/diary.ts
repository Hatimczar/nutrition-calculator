export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'

export const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack']

// A single logged food entry. Nutrient values are pre-computed and stored so
// the diary never has to re-resolve a food's source (custom food, starter
// food, packaged label, or meal ingredient) to render history.
export type FoodDiaryEntry = {
  id: string
  foodId?: string
  foodName: string
  brand?: string
  amountGrams: number
  calories: number
  proteinGrams: number
  carbohydratesGrams: number
  fatGrams: number
  fiberGrams: number
  mealType: MealType
  createdAt: string
}

export type DailyNutritionTotals = {
  calories: number
  proteinGrams: number
  carbohydratesGrams: number
  fatGrams: number
  fiberGrams: number
  byMeal: Record<MealType, {
    calories: number
    proteinGrams: number
    carbohydratesGrams: number
    fatGrams: number
    fiberGrams: number
  }>
}

export type NutrientRemaining = {
  target: number
  consumed: number
  remaining: number
  exceededBy: number
  isOverTarget: boolean
  percentConsumed: number
}

export type NutritionRemaining = {
  calories: NutrientRemaining
  proteinGrams: NutrientRemaining
  carbohydratesGrams: NutrientRemaining
  fatGrams: NutrientRemaining
  fiberGrams: NutrientRemaining
  waterLitres: NutrientRemaining
}
