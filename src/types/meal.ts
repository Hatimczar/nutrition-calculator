export type SavedMealIngredient = {
  id: string
  foodId?: string
  foodName: string
  amountGrams: number
  calories: number
  proteinGrams: number
  carbohydratesGrams: number
  fatGrams: number
  fiberGrams: number
}

export type SavedMeal = {
  id: string
  name: string
  servings: number
  ingredients: SavedMealIngredient[]
  totalWeightGrams: number
  totalCalories: number
  totalProteinGrams: number
  totalCarbohydratesGrams: number
  totalFatGrams: number
  totalFiberGrams: number
  createdAt: string
}
