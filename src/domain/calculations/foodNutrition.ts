import { FoodItem, FoodNutritionResult, NutritionPerServing } from '../../types/food'
import { SavedMeal, SavedMealIngredient } from '../../types/meal'

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

function roundResult(raw: {
  calories: number
  proteinGrams: number
  carbohydratesGrams: number
  fatGrams: number
  fiberGrams: number
}): FoodNutritionResult {
  return {
    calories: round(raw.calories, 0),
    proteinGrams: round(raw.proteinGrams, 1),
    carbohydratesGrams: round(raw.carbohydratesGrams, 1),
    fatGrams: round(raw.fatGrams, 1),
    fiberGrams: round(raw.fiberGrams, 1),
  }
}

// Consumed amount = (amount eaten in grams / 100) x nutrient value per 100 g.
// Internal math stays at full precision; rounding only happens for display.
export function calculateFoodNutrition(food: FoodItem, amountGrams: number): FoodNutritionResult {
  const factor = amountGrams / 100

  return roundResult({
    calories: food.caloriesPer100g * factor,
    proteinGrams: food.proteinPer100g * factor,
    carbohydratesGrams: food.carbohydratesPer100g * factor,
    fatGrams: food.fatPer100g * factor,
    fiberGrams: food.fiberPer100g * factor,
  })
}

// Consumed amount = nutrient per serving x servings eaten.
export function calculatePackagedFoodNutrition(
  perServing: NutritionPerServing,
  servingsConsumed: number,
): FoodNutritionResult {
  return roundResult({
    calories: perServing.caloriesPerServing * servingsConsumed,
    proteinGrams: perServing.proteinPerServing * servingsConsumed,
    carbohydratesGrams: perServing.carbohydratesPerServing * servingsConsumed,
    fatGrams: perServing.fatPerServing * servingsConsumed,
    fiberGrams: perServing.fiberPerServing * servingsConsumed,
  })
}

// Per 100 g value = value per serving / serving size in grams x 100.
export function derivePer100gFromServing(perServing: NutritionPerServing) {
  const factor = 100 / perServing.servingSizeGrams

  return {
    caloriesPer100g: round(perServing.caloriesPerServing * factor, 0),
    proteinPer100g: round(perServing.proteinPerServing * factor, 1),
    carbohydratesPer100g: round(perServing.carbohydratesPerServing * factor, 1),
    fatPer100g: round(perServing.fatPerServing * factor, 1),
    fiberPer100g: round(perServing.fiberPerServing * factor, 1),
  }
}

// Sum of each ingredient's own per-100g contribution.
export function calculateMealNutrition(
  ingredients: Array<{
    calories: number
    proteinGrams: number
    carbohydratesGrams: number
    fatGrams: number
    fiberGrams: number
  }>,
): FoodNutritionResult {
  const raw = ingredients.reduce(
    (sum, ingredient) => ({
      calories: sum.calories + ingredient.calories,
      proteinGrams: sum.proteinGrams + ingredient.proteinGrams,
      carbohydratesGrams: sum.carbohydratesGrams + ingredient.carbohydratesGrams,
      fatGrams: sum.fatGrams + ingredient.fatGrams,
      fiberGrams: sum.fiberGrams + ingredient.fiberGrams,
    }),
    { calories: 0, proteinGrams: 0, carbohydratesGrams: 0, fatGrams: 0, fiberGrams: 0 },
  )

  return roundResult(raw)
}

// Per-serving nutrition = total recipe nutrition / number of servings.
// Caller must ensure servings > 0 (see validateServings).
export function calculatePerServing(
  total: FoodNutritionResult,
  servings: number,
): FoodNutritionResult {
  return roundResult({
    calories: total.calories / servings,
    proteinGrams: total.proteinGrams / servings,
    carbohydratesGrams: total.carbohydratesGrams / servings,
    fatGrams: total.fatGrams / servings,
    fiberGrams: total.fiberGrams / servings,
  })
}

// Consumed nutrient = meal total nutrient x portion percentage.
export function calculatePartialMeal(meal: SavedMeal, portionPercent: number): FoodNutritionResult {
  const fraction = portionPercent / 100

  return roundResult({
    calories: meal.totalCalories * fraction,
    proteinGrams: meal.totalProteinGrams * fraction,
    carbohydratesGrams: meal.totalCarbohydratesGrams * fraction,
    fatGrams: meal.totalFatGrams * fraction,
    fiberGrams: meal.totalFiberGrams * fraction,
  })
}

// Consumed nutrient (grams-based portion) = meal total nutrient x (gramsConsumed / totalWeightGrams).
export function calculatePartialMealByGrams(
  meal: SavedMeal,
  gramsConsumed: number,
): FoodNutritionResult {
  if (meal.totalWeightGrams === 0) {
    return roundResult({ calories: 0, proteinGrams: 0, carbohydratesGrams: 0, fatGrams: 0, fiberGrams: 0 })
  }

  const fraction = gramsConsumed / meal.totalWeightGrams

  return roundResult({
    calories: meal.totalCalories * fraction,
    proteinGrams: meal.totalProteinGrams * fraction,
    carbohydratesGrams: meal.totalCarbohydratesGrams * fraction,
    fatGrams: meal.totalFatGrams * fraction,
    fiberGrams: meal.totalFiberGrams * fraction,
  })
}

export function buildMealIngredientTotals(ingredients: SavedMealIngredient[]) {
  const totals = calculateMealNutrition(ingredients)
  const totalWeightGrams = ingredients.reduce((sum, item) => sum + item.amountGrams, 0)

  return { ...totals, totalWeightGrams }
}
