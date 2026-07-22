import { NutritionResult } from '../../types/nutrition'
import { DailyNutritionTotals, FoodDiaryEntry, MEAL_TYPES, NutritionRemaining, NutrientRemaining } from '../../types/diary'

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

const EMPTY_MEAL_TOTALS = {
  calories: 0,
  proteinGrams: 0,
  carbohydratesGrams: 0,
  fatGrams: 0,
  fiberGrams: 0,
}

export function calculateDailyTotals(entries: FoodDiaryEntry[]): DailyNutritionTotals {
  const byMeal = MEAL_TYPES.reduce(
    (acc, mealType) => {
      acc[mealType] = { ...EMPTY_MEAL_TOTALS }
      return acc
    },
    {} as DailyNutritionTotals['byMeal'],
  )

  const totals = { ...EMPTY_MEAL_TOTALS }

  for (const entry of entries) {
    totals.calories += entry.calories
    totals.proteinGrams += entry.proteinGrams
    totals.carbohydratesGrams += entry.carbohydratesGrams
    totals.fatGrams += entry.fatGrams
    totals.fiberGrams += entry.fiberGrams

    const mealTotals = byMeal[entry.mealType]
    mealTotals.calories += entry.calories
    mealTotals.proteinGrams += entry.proteinGrams
    mealTotals.carbohydratesGrams += entry.carbohydratesGrams
    mealTotals.fatGrams += entry.fatGrams
    mealTotals.fiberGrams += entry.fiberGrams
  }

  return {
    calories: round(totals.calories, 0),
    proteinGrams: round(totals.proteinGrams, 1),
    carbohydratesGrams: round(totals.carbohydratesGrams, 1),
    fatGrams: round(totals.fatGrams, 1),
    fiberGrams: round(totals.fiberGrams, 1),
    byMeal,
  }
}

function nutrientRemaining(target: number, consumed: number, decimals: number): NutrientRemaining {
  const diff = target - consumed
  const percentConsumed = target > 0 ? round((consumed / target) * 100, 0) : 0

  return {
    target: round(target, decimals),
    consumed: round(consumed, decimals),
    remaining: round(Math.max(0, diff), decimals),
    exceededBy: round(Math.max(0, -diff), decimals),
    isOverTarget: diff < 0,
    percentConsumed: Math.min(100, Math.max(0, percentConsumed)),
  }
}

// Remaining = max(0, target - consumed). Over-target amounts are surfaced via
// exceededBy/isOverTarget instead of a negative "remaining" value.
// Water isn't logged in the diary (no water-intake entry point yet), so its
// "consumed" is always 0 until that's added.
export function calculateRemainingTargets(
  targets: NutritionResult,
  consumed: DailyNutritionTotals,
): NutritionRemaining {
  return {
    calories: nutrientRemaining(targets.calories, consumed.calories, 0),
    proteinGrams: nutrientRemaining(targets.proteinGrams, consumed.proteinGrams, 0),
    carbohydratesGrams: nutrientRemaining(
      targets.carbohydrateGrams,
      consumed.carbohydratesGrams,
      1,
    ),
    fatGrams: nutrientRemaining(targets.fatGrams, consumed.fatGrams, 1),
    fiberGrams: nutrientRemaining(targets.fiberGrams, consumed.fiberGrams, 1),
    waterLitres: nutrientRemaining(targets.waterLitres, 0, 2),
  }
}
