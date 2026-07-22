export type NumericValidation = { valid: true; value: number } | { valid: false; error: string }

type ParseOptions = {
  label: string
  allowZero?: boolean
  max?: number
}

// Shared numeric-field parser: rejects blank input, non-numeric text,
// negatives (unless allowZero), NaN/Infinity, and unrealistic magnitudes.
export function parseNonNegativeNumber(input: string, options: ParseOptions): NumericValidation {
  const trimmed = input.trim()
  const { label, allowZero = true, max } = options

  if (trimmed.length === 0) {
    return { valid: false, error: `Enter ${label}.` }
  }

  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    return { valid: false, error: `${label} must be a valid positive number.` }
  }

  const value = Number(trimmed)

  if (!Number.isFinite(value) || Number.isNaN(value)) {
    return { valid: false, error: `${label} must be a valid positive number.` }
  }

  if (!allowZero && value <= 0) {
    return { valid: false, error: `${label} must be greater than zero.` }
  }

  if (allowZero && value < 0) {
    return { valid: false, error: `${label} cannot be negative.` }
  }

  if (typeof max === 'number' && value > max) {
    return { valid: false, error: `${label} seems unrealistically high.` }
  }

  return { valid: true, value }
}

export type FieldErrors = Record<string, string>

export function validateFoodName(name: string): string | null {
  if (name.trim().length === 0) {
    return 'Food name is required.'
  }
  return null
}

export type ManualFoodFormInput = {
  name: string
  brand: string
  caloriesPer100g: string
  proteinPer100g: string
  carbohydratesPer100g: string
  fatPer100g: string
  fiberPer100g: string
  amountGrams: string
}

export type ManualFoodFormValues = {
  name: string
  brand?: string
  caloriesPer100g: number
  proteinPer100g: number
  carbohydratesPer100g: number
  fatPer100g: number
  fiberPer100g: number
  amountGrams: number
}

export function validateManualFoodForm(
  input: ManualFoodFormInput,
): { valid: true; values: ManualFoodFormValues } | { valid: false; errors: FieldErrors } {
  const errors: FieldErrors = {}

  const nameError = validateFoodName(input.name)
  if (nameError) errors.name = nameError

  const calories = parseNonNegativeNumber(input.caloriesPer100g, {
    label: 'Calories per 100 g',
    max: 900,
  })
  if (!calories.valid) errors.caloriesPer100g = calories.error

  const protein = parseNonNegativeNumber(input.proteinPer100g, {
    label: 'Protein per 100 g',
    max: 100,
  })
  if (!protein.valid) errors.proteinPer100g = protein.error

  const carbohydrates = parseNonNegativeNumber(input.carbohydratesPer100g, {
    label: 'Carbohydrates per 100 g',
    max: 100,
  })
  if (!carbohydrates.valid) errors.carbohydratesPer100g = carbohydrates.error

  const fat = parseNonNegativeNumber(input.fatPer100g, { label: 'Fat per 100 g', max: 100 })
  if (!fat.valid) errors.fatPer100g = fat.error

  const fiber = parseNonNegativeNumber(input.fiberPer100g, { label: 'Fiber per 100 g', max: 100 })
  if (!fiber.valid) errors.fiberPer100g = fiber.error

  const amount = parseNonNegativeNumber(input.amountGrams, {
    label: 'Amount eaten',
    allowZero: false,
    max: 5000,
  })
  if (!amount.valid) errors.amountGrams = amount.error

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors }
  }

  return {
    valid: true,
    values: {
      name: input.name.trim(),
      brand: input.brand.trim() || undefined,
      caloriesPer100g: (calories as { valid: true; value: number }).value,
      proteinPer100g: (protein as { valid: true; value: number }).value,
      carbohydratesPer100g: (carbohydrates as { valid: true; value: number }).value,
      fatPer100g: (fat as { valid: true; value: number }).value,
      fiberPer100g: (fiber as { valid: true; value: number }).value,
      amountGrams: (amount as { valid: true; value: number }).value,
    },
  }
}

export type PackagedFoodFormInput = {
  servingSizeGrams: string
  caloriesPerServing: string
  proteinPerServing: string
  carbohydratesPerServing: string
  fatPerServing: string
  fiberPerServing: string
  servingsEaten: string
}

export type PackagedFoodFormValues = {
  servingSizeGrams: number
  caloriesPerServing: number
  proteinPerServing: number
  carbohydratesPerServing: number
  fatPerServing: number
  fiberPerServing: number
  servingsEaten: number
}

export function validatePackagedFoodForm(
  input: PackagedFoodFormInput,
): { valid: true; values: PackagedFoodFormValues } | { valid: false; errors: FieldErrors } {
  const errors: FieldErrors = {}

  const servingSize = parseNonNegativeNumber(input.servingSizeGrams, {
    label: 'Serving size',
    allowZero: false,
    max: 2000,
  })
  if (!servingSize.valid) errors.servingSizeGrams = servingSize.error

  const calories = parseNonNegativeNumber(input.caloriesPerServing, {
    label: 'Calories per serving',
    max: 5000,
  })
  if (!calories.valid) errors.caloriesPerServing = calories.error

  const protein = parseNonNegativeNumber(input.proteinPerServing, {
    label: 'Protein per serving',
    max: 500,
  })
  if (!protein.valid) errors.proteinPerServing = protein.error

  const carbohydrates = parseNonNegativeNumber(input.carbohydratesPerServing, {
    label: 'Carbohydrates per serving',
    max: 500,
  })
  if (!carbohydrates.valid) errors.carbohydratesPerServing = carbohydrates.error

  const fat = parseNonNegativeNumber(input.fatPerServing, { label: 'Fat per serving', max: 500 })
  if (!fat.valid) errors.fatPerServing = fat.error

  const fiber = parseNonNegativeNumber(input.fiberPerServing, {
    label: 'Fiber per serving',
    max: 200,
  })
  if (!fiber.valid) errors.fiberPerServing = fiber.error

  const servingsEaten = parseNonNegativeNumber(input.servingsEaten, {
    label: 'Number of servings eaten',
    allowZero: false,
    max: 50,
  })
  if (!servingsEaten.valid) errors.servingsEaten = servingsEaten.error

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors }
  }

  return {
    valid: true,
    values: {
      servingSizeGrams: (servingSize as { valid: true; value: number }).value,
      caloriesPerServing: (calories as { valid: true; value: number }).value,
      proteinPerServing: (protein as { valid: true; value: number }).value,
      carbohydratesPerServing: (carbohydrates as { valid: true; value: number }).value,
      fatPerServing: (fat as { valid: true; value: number }).value,
      fiberPerServing: (fiber as { valid: true; value: number }).value,
      servingsEaten: (servingsEaten as { valid: true; value: number }).value,
    },
  }
}

export function validateServings(input: string): NumericValidation {
  return parseNonNegativeNumber(input, { label: 'Number of servings', allowZero: false, max: 100 })
}

export function validatePortionPercent(input: string): NumericValidation {
  return parseNonNegativeNumber(input, {
    label: 'Portion percentage',
    allowZero: false,
    max: 500,
  })
}
