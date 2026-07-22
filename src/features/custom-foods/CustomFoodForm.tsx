import { useState } from 'react'
import { FoodItem } from '../../types/food'
import { parseNonNegativeNumber, validateFoodName } from '../../utils/foodValidation'
import { generateId } from '../../utils/id'
import {
  cardClass,
  fieldErrorClass,
  fieldInputClass,
  fieldLabelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../components/formStyles'

type CustomFoodFormProps = {
  initialFood?: FoodItem
  onSave: (food: FoodItem) => void
  onCancel: () => void
}

type FormState = {
  name: string
  brand: string
  category: string
  caloriesPer100g: string
  proteinPer100g: string
  carbohydratesPer100g: string
  fatPer100g: string
  fiberPer100g: string
}

function toFormState(food?: FoodItem): FormState {
  return {
    name: food?.name ?? '',
    brand: food?.brand ?? '',
    category: food?.category ?? '',
    caloriesPer100g: food ? String(food.caloriesPer100g) : '',
    proteinPer100g: food ? String(food.proteinPer100g) : '',
    carbohydratesPer100g: food ? String(food.carbohydratesPer100g) : '',
    fatPer100g: food ? String(food.fatPer100g) : '',
    fiberPer100g: food ? String(food.fiberPer100g) : '',
  }
}

export function CustomFoodForm({ initialFood, onSave, onCancel }: CustomFoodFormProps) {
  const [form, setForm] = useState<FormState>(toFormState(initialFood))
  const [errors, setErrors] = useState<Record<string, string>>({})

  const updateField = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSave = () => {
    const nextErrors: Record<string, string> = {}

    const nameError = validateFoodName(form.name)
    if (nameError) nextErrors.name = nameError

    const calories = parseNonNegativeNumber(form.caloriesPer100g, {
      label: 'Calories per 100 g',
      max: 900,
    })
    if (!calories.valid) nextErrors.caloriesPer100g = calories.error

    const protein = parseNonNegativeNumber(form.proteinPer100g, {
      label: 'Protein per 100 g',
      max: 100,
    })
    if (!protein.valid) nextErrors.proteinPer100g = protein.error

    const carbohydrates = parseNonNegativeNumber(form.carbohydratesPer100g, {
      label: 'Carbohydrates per 100 g',
      max: 100,
    })
    if (!carbohydrates.valid) nextErrors.carbohydratesPer100g = carbohydrates.error

    const fat = parseNonNegativeNumber(form.fatPer100g, { label: 'Fat per 100 g', max: 100 })
    if (!fat.valid) nextErrors.fatPer100g = fat.error

    const fiber = parseNonNegativeNumber(form.fiberPer100g, { label: 'Fiber per 100 g', max: 100 })
    if (!fiber.valid) nextErrors.fiberPer100g = fiber.error

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setErrors({})

    onSave({
      id: initialFood?.id ?? generateId(),
      name: form.name.trim(),
      brand: form.brand.trim() || undefined,
      category: form.category.trim() || undefined,
      caloriesPer100g: (calories as { valid: true; value: number }).value,
      proteinPer100g: (protein as { valid: true; value: number }).value,
      carbohydratesPer100g: (carbohydrates as { valid: true; value: number }).value,
      fatPer100g: (fat as { valid: true; value: number }).value,
      fiberPer100g: (fiber as { valid: true; value: number }).value,
      isCustom: true,
    })
  }

  return (
    <div className={cardClass}>
      <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-50">
        {initialFood ? 'Edit custom food' : 'Create custom food'}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Food name" error={errors.name}>
          <input
            type="text"
            value={form.name}
            onChange={updateField('name')}
            className={fieldInputClass(Boolean(errors.name))}
          />
        </Field>
        <Field label="Brand (optional)">
          <input
            type="text"
            value={form.brand}
            onChange={updateField('brand')}
            className={fieldInputClass(false)}
          />
        </Field>
        <Field label="Category (optional)">
          <input
            type="text"
            value={form.category}
            onChange={updateField('category')}
            className={fieldInputClass(false)}
            placeholder="e.g. Snacks"
          />
        </Field>
        <Field label="Calories per 100 g" error={errors.caloriesPer100g}>
          <input
            type="text"
            inputMode="decimal"
            value={form.caloriesPer100g}
            onChange={updateField('caloriesPer100g')}
            className={fieldInputClass(Boolean(errors.caloriesPer100g))}
          />
        </Field>
        <Field label="Protein per 100 g" error={errors.proteinPer100g}>
          <input
            type="text"
            inputMode="decimal"
            value={form.proteinPer100g}
            onChange={updateField('proteinPer100g')}
            className={fieldInputClass(Boolean(errors.proteinPer100g))}
          />
        </Field>
        <Field label="Carbohydrates per 100 g" error={errors.carbohydratesPer100g}>
          <input
            type="text"
            inputMode="decimal"
            value={form.carbohydratesPer100g}
            onChange={updateField('carbohydratesPer100g')}
            className={fieldInputClass(Boolean(errors.carbohydratesPer100g))}
          />
        </Field>
        <Field label="Fat per 100 g" error={errors.fatPer100g}>
          <input
            type="text"
            inputMode="decimal"
            value={form.fatPer100g}
            onChange={updateField('fatPer100g')}
            className={fieldInputClass(Boolean(errors.fatPer100g))}
          />
        </Field>
        <Field label="Fiber per 100 g" error={errors.fiberPer100g}>
          <input
            type="text"
            inputMode="decimal"
            value={form.fiberPer100g}
            onChange={updateField('fiberPer100g')}
            className={fieldInputClass(Boolean(errors.fiberPer100g))}
          />
        </Field>
      </div>

      <div className="mt-6 flex gap-3">
        <button type="button" onClick={handleSave} className={`${primaryButtonClass} flex-1`}>
          Save food
        </button>
        <button type="button" onClick={onCancel} className={`${secondaryButtonClass} flex-1`}>
          Cancel
        </button>
      </div>
    </div>
  )
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className={fieldLabelClass}>{label}</label>
      {children}
      {error && <p className={fieldErrorClass}>{error}</p>}
    </div>
  )
}
