import { describe, expect, it } from 'vitest'
import { calculateDailyTotals, calculateRemainingTargets } from './dailyTotals'
import { FoodDiaryEntry } from '../../types/diary'
import { NutritionResult } from '../../types/nutrition'

function makeEntry(overrides: Partial<FoodDiaryEntry>): FoodDiaryEntry {
  return {
    id: overrides.id ?? 'entry-1',
    foodName: 'Test food',
    amountGrams: 100,
    calories: 100,
    proteinGrams: 10,
    carbohydratesGrams: 10,
    fatGrams: 5,
    fiberGrams: 2,
    mealType: 'Breakfast',
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

describe('calculateDailyTotals', () => {
  it('sums entries across meals and per meal type', () => {
    const entries: FoodDiaryEntry[] = [
      makeEntry({ id: '1', mealType: 'Breakfast', calories: 300, proteinGrams: 20 }),
      makeEntry({ id: '2', mealType: 'Lunch', calories: 500, proteinGrams: 40 }),
      makeEntry({ id: '3', mealType: 'Lunch', calories: 200, proteinGrams: 15 }),
    ]

    const totals = calculateDailyTotals(entries)

    expect(totals.calories).toBe(1000)
    expect(totals.proteinGrams).toBe(75)
    expect(totals.byMeal.Breakfast.calories).toBe(300)
    expect(totals.byMeal.Lunch.calories).toBe(700)
    expect(totals.byMeal.Dinner.calories).toBe(0)
    expect(totals.byMeal.Snack.calories).toBe(0)
  })

  it('returns all zeros for an empty diary', () => {
    const totals = calculateDailyTotals([])
    expect(totals.calories).toBe(0)
    expect(totals.fiberGrams).toBe(0)
  })
})

describe('calculateRemainingTargets', () => {
  const targets: NutritionResult = {
    calories: 1820,
    proteinGrams: 140,
    fatGrams: 60.7,
    fiberGrams: 25.5,
    carbohydrateGrams: 178.5,
    waterLitres: 2.33,
    proteinCalories: 560,
    fatCalories: 546,
    carbohydrateCalories: 714,
  }

  it('reports remaining amounts under target without going negative', () => {
    const consumed = calculateDailyTotals([
      makeEntry({ calories: 1250, proteinGrams: 98, carbohydratesGrams: 120, fatGrams: 43, fiberGrams: 18 }),
    ])

    const remaining = calculateRemainingTargets(targets, consumed)

    expect(remaining.calories.remaining).toBe(570)
    expect(remaining.calories.isOverTarget).toBe(false)
    expect(remaining.calories.exceededBy).toBe(0)
    expect(remaining.proteinGrams.remaining).toBe(42)
  })

  it('flags an over-target nutrient as exceeded instead of negative', () => {
    const consumed = calculateDailyTotals([makeEntry({ calories: 2000, proteinGrams: 10 })])

    const remaining = calculateRemainingTargets(targets, consumed)

    expect(remaining.calories.isOverTarget).toBe(true)
    expect(remaining.calories.remaining).toBe(0)
    expect(remaining.calories.exceededBy).toBe(180)
  })

  it('clamps percentConsumed to 100 for the progress bar even when over target', () => {
    const consumed = calculateDailyTotals([makeEntry({ calories: 3640, proteinGrams: 10 })])
    const remaining = calculateRemainingTargets(targets, consumed)
    expect(remaining.calories.percentConsumed).toBe(100)
  })

  it('treats water as not-yet-logged (0 consumed) since diary has no water entry point', () => {
    const consumed = calculateDailyTotals([])
    const remaining = calculateRemainingTargets(targets, consumed)
    expect(remaining.waterLitres.consumed).toBe(0)
    expect(remaining.waterLitres.target).toBe(2.33)
  })
})
