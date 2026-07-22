export type NutritionResult = {
  calories: number
  proteinGrams: number
  fatGrams: number
  fiberGrams: number
  carbohydrateGrams: number
  waterLitres: number
  proteinCalories: number
  fatCalories: number
  carbohydrateCalories: number
}

export type ValidationResult =
  | { valid: true; weightKg: number }
  | { valid: false; error: string }
