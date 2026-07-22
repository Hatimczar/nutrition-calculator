import { useMemo, useState } from 'react'
import { MealType } from '../../types/diary'
import { MealTypeSelect } from '../../components/MealTypeSelect'
import { calculateFoodNutrition } from '../../domain/calculations/foodNutrition'
import {
  ManualFoodFormInput,
  validateManualFoodForm,
} from '../../utils/foodValidation'
import { useAppState } from '../../state/AppStateContext'
import { generateId } from '../../utils/id'
import {
  cardClass,
  fieldErrorClass,
  fieldInputClass,
  fieldLabelClass,
  primaryButtonClass,
} from '../../components/formStyles'

const EMPTY_FORM: ManualFoodFormInput = {
  name: '',
  brand: '',
  caloriesPer100g: '',
  proteinPer100g: '',
  carbohydratesPer100g: '',
  fatPer100g: '',
  fiberPer100g: '',
  amountGrams: '100',
}

type AddFoodFormProps = {
  onAdded: () => void
}

export function AddFoodForm({ onAdded }: AddFoodFormProps) {
  const { addEntry, saveFood } = useAppState()
  const [form, setForm] = useState<ManualFoodFormInput>(EMPTY_FORM)
  const [mealType, setMealType] = useState<MealType>('Breakfast')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saveAsCustom, setSaveAsCustom] = useState(true)

  const validation = useMemo(() => validateManualFoodForm(form), [form])

  const preview = useMemo(() => {
    if (!validation.valid) return null
    const { values } = validation
    return calculateFoodNutrition(
      {
        id: 'preview',
        name: values.name,
        caloriesPer100g: values.caloriesPer100g,
        proteinPer100g: values.proteinPer100g,
        carbohydratesPer100g: values.carbohydratesPer100g,
        fatPer100g: values.fatPer100g,
        fiberPer100g: values.fiberPer100g,
        isCustom: true,
      },
      values.amountGrams,
    )
  }, [validation])

  const updateField = (field: keyof ManualFoodFormInput) => (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleAdd = () => {
    if (!validation.valid) {
      setErrors(validation.errors)
      return
    }
    setErrors({})

    const { values } = validation
    let foodId: string | undefined

    if (saveAsCustom) {
      foodId = generateId()
      saveFood({
        id: foodId,
        name: values.name,
        brand: values.brand,
        caloriesPer100g: values.caloriesPer100g,
        proteinPer100g: values.proteinPer100g,
        carbohydratesPer100g: values.carbohydratesPer100g,
        fatPer100g: values.fatPer100g,
        fiberPer100g: values.fiberPer100g,
        isCustom: true,
      })
    }

    addEntry(
      {
        foodId,
        foodName: values.name,
        brand: values.brand,
        amountGrams: values.amountGrams,
        calories: preview!.calories,
        proteinGrams: preview!.proteinGrams,
        carbohydratesGrams: preview!.carbohydratesGrams,
        fatGrams: preview!.fatGrams,
        fiberGrams: preview!.fiberGrams,
        mealType,
      },
      foodId,
    )

    setForm(EMPTY_FORM)
    onAdded()
  }

  return (
    <div className={cardClass}>
      <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-50">
        Manual food entry
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Food name" error={errors.name}>
          <input
            type="text"
            value={form.name}
            onChange={updateField('name')}
            className={fieldInputClass(Boolean(errors.name))}
            placeholder="e.g. Grilled tofu"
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
        <Field label="Amount eaten (g)" error={errors.amountGrams}>
          <input
            type="text"
            inputMode="decimal"
            value={form.amountGrams}
            onChange={updateField('amountGrams')}
            className={fieldInputClass(Boolean(errors.amountGrams))}
          />
        </Field>
        <MealTypeSelect value={mealType} onChange={setMealType} id="manual-meal-type" />
      </div>

      <label className="mt-4 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
        <input
          type="checkbox"
          checked={saveAsCustom}
          onChange={(e) => setSaveAsCustom(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 dark:border-slate-600"
        />
        Save this as a custom food for future use
      </label>

      {preview && (
        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-900 sm:grid-cols-5">
          <PreviewStat label="Calories" value={`${preview.calories} kcal`} />
          <PreviewStat label="Protein" value={`${preview.proteinGrams} g`} />
          <PreviewStat label="Carbs" value={`${preview.carbohydratesGrams} g`} />
          <PreviewStat label="Fat" value={`${preview.fatGrams} g`} />
          <PreviewStat label="Fiber" value={`${preview.fiberGrams} g`} />
        </div>
      )}

      <button type="button" onClick={handleAdd} className={`${primaryButtonClass} mt-5 w-full`}>
        Add to Diary
      </button>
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

function PreviewStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400 dark:text-slate-500">{label}</p>
      <p className="font-semibold text-slate-900 dark:text-slate-50">{value}</p>
    </div>
  )
}
