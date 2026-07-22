import { ValidationResult } from '../types/nutrition'

export const MIN_WEIGHT_KG = 20
export const MAX_WEIGHT_KG = 300

export function validateWeight(input: string): ValidationResult {
  const trimmed = input.trim()

  if (trimmed.length === 0) {
    return { valid: false, error: 'Please enter your body weight.' }
  }

  // Only digits and a single optional decimal point are allowed.
  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    return { valid: false, error: 'Enter a valid positive number, e.g. 72.5.' }
  }

  const weightKg = Number(trimmed)

  if (!Number.isFinite(weightKg) || Number.isNaN(weightKg)) {
    return { valid: false, error: 'Enter a valid positive number, e.g. 72.5.' }
  }

  if (weightKg < MIN_WEIGHT_KG) {
    return {
      valid: false,
      error: `Weight must be at least ${MIN_WEIGHT_KG} kg.`,
    }
  }

  if (weightKg > MAX_WEIGHT_KG) {
    return {
      valid: false,
      error: `Weight must be no more than ${MAX_WEIGHT_KG} kg.`,
    }
  }

  return { valid: true, weightKg }
}
