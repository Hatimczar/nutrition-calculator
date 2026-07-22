import { describe, expect, it } from 'vitest'
import {
  buildMealIngredientTotals,
  calculateFoodNutrition,
  calculateMealNutrition,
  calculatePackagedFoodNutrition,
  calculatePartialMeal,
  calculatePartialMealByGrams,
  calculatePerServing,
  derivePer100gFromServing,
} from './foodNutrition'
import { FoodItem } from '../../types/food'
import { SavedMeal, SavedMealIngredient } from '../../types/meal'

const chickenBreast: FoodItem = {
  id: 'chicken-breast',
  name: 'Cooked chicken breast',
  caloriesPer100g: 165,
  proteinPer100g: 31,
  carbohydratesPer100g: 0,
  fatPer100g: 3.6,
  fiberPer100g: 0,
  isCustom: false,
}

describe('calculateFoodNutrition', () => {
  it('scales per-100g values by amount eaten (150g chicken breast)', () => {
    const result = calculateFoodNutrition(chickenBreast, 150)

    expect(result).toEqual({
      calories: 248, // 247.5 rounds to 248 (nearest whole)
      proteinGrams: 46.5,
      carbohydratesGrams: 0,
      fatGrams: 5.4,
      fiberGrams: 0,
    })
  })

  it('handles decimal gram amounts', () => {
    const result = calculateFoodNutrition(chickenBreast, 72.5)
    expect(result.proteinGrams).toBeCloseTo(22.5, 5)
  })

  it('supports zero fiber foods without error', () => {
    const result = calculateFoodNutrition(chickenBreast, 100)
    expect(result.fiberGrams).toBe(0)
  })
})

describe('calculatePackagedFoodNutrition', () => {
  it('multiplies per-serving values by servings eaten', () => {
    const result = calculatePackagedFoodNutrition(
      {
        servingSizeGrams: 30,
        caloriesPerServing: 120,
        proteinPerServing: 3,
        carbohydratesPerServing: 22,
        fatPerServing: 2,
        fiberPerServing: 2,
      },
      2,
    )

    expect(result).toEqual({
      calories: 240,
      proteinGrams: 6,
      carbohydratesGrams: 44,
      fatGrams: 4,
      fiberGrams: 4,
    })
  })

  it('derives equivalent per-100g values from a serving size', () => {
    const per100g = derivePer100gFromServing({
      servingSizeGrams: 30,
      caloriesPerServing: 120,
      proteinPerServing: 3,
      carbohydratesPerServing: 22,
      fatPerServing: 2,
      fiberPerServing: 2,
    })

    expect(per100g).toEqual({
      caloriesPer100g: 400,
      proteinPer100g: 10,
      carbohydratesPer100g: 73.3,
      fatPer100g: 6.7,
      fiberPer100g: 6.7,
    })
  })
})

describe('calculateMealNutrition', () => {
  const ingredients: SavedMealIngredient[] = [
    {
      id: '1',
      foodName: 'Chicken breast',
      amountGrams: 150,
      calories: 248,
      proteinGrams: 46.5,
      carbohydratesGrams: 0,
      fatGrams: 5.4,
      fiberGrams: 0,
    },
    {
      id: '2',
      foodName: 'Cooked rice',
      amountGrams: 200,
      calories: 260,
      proteinGrams: 5.4,
      carbohydratesGrams: 56,
      fatGrams: 0.6,
      fiberGrams: 0.8,
    },
  ]

  it('sums ingredient contributions into a total', () => {
    const result = calculateMealNutrition(ingredients)
    expect(result).toEqual({
      calories: 508,
      proteinGrams: 51.9,
      carbohydratesGrams: 56,
      fatGrams: 6,
      fiberGrams: 0.8,
    })
  })

  it('buildMealIngredientTotals also sums total weight', () => {
    const result = buildMealIngredientTotals(ingredients)
    expect(result.totalWeightGrams).toBe(350)
    expect(result.calories).toBe(508)
  })
})

describe('calculatePerServing', () => {
  it('divides recipe totals by number of servings', () => {
    const total = { calories: 1000, proteinGrams: 100, carbohydratesGrams: 100, fatGrams: 40, fiberGrams: 20 }
    const perServing = calculatePerServing(total, 4)

    expect(perServing).toEqual({
      calories: 250,
      proteinGrams: 25,
      carbohydratesGrams: 25,
      fatGrams: 10,
      fiberGrams: 5,
    })
  })
})

describe('calculatePartialMeal', () => {
  const meal: SavedMeal = {
    id: 'meal-1',
    name: 'Chicken and Rice',
    servings: 1,
    ingredients: [],
    totalWeightGrams: 350,
    totalCalories: 508,
    totalProteinGrams: 51.9,
    totalCarbohydratesGrams: 56,
    totalFatGrams: 6,
    totalFiberGrams: 0.8,
    createdAt: new Date().toISOString(),
  }

  it('scales total nutrition by portion percentage', () => {
    const result = calculatePartialMeal(meal, 50)
    expect(result.calories).toBe(254)
    expect(result.proteinGrams).toBe(26)
  })

  it('scales total nutrition by grams consumed relative to total weight', () => {
    const result = calculatePartialMealByGrams(meal, 175)
    expect(result.calories).toBe(254)
  })

  it('returns zero when a meal has no recorded weight', () => {
    const emptyMeal = { ...meal, totalWeightGrams: 0 }
    const result = calculatePartialMealByGrams(emptyMeal, 100)
    expect(result.calories).toBe(0)
  })
})
