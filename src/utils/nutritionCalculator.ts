import { NutritionResult } from '../types/nutrition'

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

// All formulas are derived directly from body weight (W) in kilograms.
// Goal/name inputs are display-only and never affect these calculations.
export function calculateNutrition(weightKg: number): NutritionResult {
  const W = weightKg

  // Calories = W x 26
  const rawCalories = W * 26

  // Protein = W x 2
  const rawProtein = W * 2

  // Fat = Calories / 30
  const rawFat = rawCalories / 30

  // Fiber = (Calories / 1000) x 14 -- do not use Calories x 0.14
  const rawFiber = (rawCalories / 1000) * 14

  // Carbohydrates = (Calories - (Protein x 4) - (Fat x 9)) / 4
  const rawCarbohydrates = (rawCalories - rawProtein * 4 - rawFat * 9) / 4

  // Water = W / 30
  const rawWater = W / 30

  const calories = round(rawCalories, 0)
  const proteinGrams = round(rawProtein, 0)
  const fatGrams = round(rawFat, 1)
  const fiberGrams = round(rawFiber, 1)
  const carbohydrateGrams = round(rawCarbohydrates, 1)
  const waterLitres = round(rawWater, 2)

  // Macro summary calories are derived from the displayed (rounded) gram values,
  // so small differences vs. the calorie target come only from rounding.
  const proteinCalories = round(proteinGrams * 4, 0)
  const fatCalories = round(fatGrams * 9, 0)
  const carbohydrateCalories = round(carbohydrateGrams * 4, 0)

  return {
    calories,
    proteinGrams,
    fatGrams,
    fiberGrams,
    carbohydrateGrams,
    waterLitres,
    proteinCalories,
    fatCalories,
    carbohydrateCalories,
  }
}
