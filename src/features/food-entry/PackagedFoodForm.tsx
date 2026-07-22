import { useMemo, useState } from 'react'
import { MealType } from '../../types/diary'
import { MealTypeSelect } from '../../components/MealTypeSelect'
import {
  calculatePackagedFoodNutrition,
  derivePer100gFromServing,
} from '../../domain/calculations/foodNutrition'
import { PackagedFoodFormInput, validatePackagedFoodForm } from '../../utils/foodValidation'
import { useAppState } from '../../state/AppStateContext'
import {
  cardClass,
  fieldErrorClass,
  fieldInputClass,
  fieldLabelClass,
  primaryButtonClass,
} from '../../components/formStyles'

const EMPTY_FORM: PackagedFoodFormInput = {
  servingSizeGrams: '',
  caloriesPerServing: '',
  proteinPerServing: '',
  carbohydratesPerServing: '',
  fatPerServing: '',
  fiberPerServing: '',
  servingsEaten: '1',
}

type PackagedFoodFormProps = {
  onAdded: () => void
}

export function PackagedFoodForm({ onAdded }: PackagedFoodFormProps) {
  const { addEntry } = useAppState()
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState<string | null>(null)
  const [form, setForm] = useState<PackagedFoodFormInput>(EMPTY_FORM)
  const [mealType, setMealType] = useState<MealType>('Breakfast')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validation = useMemo(() => validatePackagedFoodForm(form), [form])

  const consumed = useMemo(() => {
    if (!validation.valid) return null
    const { values } = validation
    return calculatePackagedFoodNutrition(values, values.servingsEaten)
  }, [validation])

  const per100g = useMemo(() => {
    if (!validation.valid) return null
    return derivePer100gFromServing(validation.values)
  }, [validation])

  const updateField = (field: keyof PackagedFoodFormInput) => (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleAdd = () => {
    const trimmedName = name.trim()
    if (trimmedName.length === 0) {
      setNameError('Food name is required.')
      return
    }
    setNameError(null)

    if (!validation.valid) {
      setErrors(validation.errors)
      return
    }
    setErrors({})

    const { values } = validation

    addEntry({
      foodName: trimmedName,
      amountGrams: values.servingSizeGrams * values.servingsEaten,
      calories: consumed!.calories,
      proteinGrams: consumed!.proteinGrams,
      carbohydratesGrams: consumed!.carbohydratesGrams,
      fatGrams: consumed!.fatGrams,
      fiberGrams: consumed!.fiberGrams,
      mealType,
    })

    setName('')
    setForm(EMPTY_FORM)
    onAdded()
  }

  return (
    <div className={cardClass}>
      <h2 className="mb-1 text-lg font-semibold text-slate-900 dark:text-slate-50">
        Nutrition label entry
      </h2>
      <p className="mb-4 text-sm text-slate-400 dark:text-slate-500">
        Enter values exactly as printed on the packaged-food label.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={fieldLabelClass}>Food name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={fieldInputClass(Boolean(nameError))}
            placeholder="e.g. Protein bar"
          />
          {nameError && <p className={fieldErrorClass}>{nameError}</p>}
        </div>

        <Field label="Serving size (g)" error={errors.servingSizeGrams}>
          <input
            type="text"
            inputMode="decimal"
            value={form.servingSizeGrams}
            onChange={updateField('servingSizeGrams')}
            className={fieldInputClass(Boolean(errors.servingSizeGrams))}
          />
        </Field>
        <Field label="Number of servings eaten" error={errors.servingsEaten}>
          <input
            type="text"
            inputMode="decimal"
            value={form.servingsEaten}
            onChange={updateField('servingsEaten')}
            className={fieldInputClass(Boolean(errors.servingsEaten))}
          />
        </Field>
        <Field label="Calories per serving" error={errors.caloriesPerServing}>
          <input
            type="text"
            inputMode="decimal"
            value={form.caloriesPerServing}
            onChange={updateField('caloriesPerServing')}
            className={fieldInputClass(Boolean(errors.caloriesPerServing))}
          />
        </Field>
        <Field label="Protein per serving (g)" error={errors.proteinPerServing}>
          <input
            type="text"
            inputMode="decimal"
            value={form.proteinPerServing}
            onChange={updateField('proteinPerServing')}
            className={fieldInputClass(Boolean(errors.proteinPerServing))}
          />
        </Field>
        <Field label="Carbohydrates per serving (g)" error={errors.carbohydratesPerServing}>
          <input
            type="text"
            inputMode="decimal"
            value={form.carbohydratesPerServing}
            onChange={updateField('carbohydratesPerServing')}
            className={fieldInputClass(Boolean(errors.carbohydratesPerServing))}
          />
        </Field>
        <Field label="Fat per serving (g)" error={errors.fatPerServing}>
          <input
            type="text"
            inputMode="decimal"
            value={form.fatPerServing}
            onChange={updateField('fatPerServing')}
            className={fieldInputClass(Boolean(errors.fatPerServing))}
          />
        </Field>
        <Field label="Fiber per serving (g)" error={errors.fiberPerServing}>
          <input
            type="text"
            inputMode="decimal"
            value={form.fiberPerServing}
            onChange={updateField('fiberPerServing')}
            className={fieldInputClass(Boolean(errors.fiberPerServing))}
          />
        </Field>
        <MealTypeSelect value={mealType} onChange={setMealType} id="packaged-meal-type" />
      </div>

      {consumed && per100g && (
        <div className="mt-5 flex flex-col gap-3">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
              Amount consumed
            </p>
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-900 sm:grid-cols-5">
              <PreviewStat label="Calories" value={`${consumed.calories} kcal`} />
              <PreviewStat label="Protein" value={`${consumed.proteinGrams} g`} />
              <PreviewStat label="Carbs" value={`${consumed.carbohydratesGrams} g`} />
              <PreviewStat label="Fat" value={`${consumed.fatGrams} g`} />
              <PreviewStat label="Fiber" value={`${consumed.fiberGrams} g`} />
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
              Equivalent per 100 g (for reference — not consumed amount)
            </p>
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-900 sm:grid-cols-5">
              <PreviewStat label="Calories" value={`${per100g.caloriesPer100g} kcal`} />
              <PreviewStat label="Protein" value={`${per100g.proteinPer100g} g`} />
              <PreviewStat label="Carbs" value={`${per100g.carbohydratesPer100g} g`} />
              <PreviewStat label="Fat" value={`${per100g.fatPer100g} g`} />
              <PreviewStat label="Fiber" value={`${per100g.fiberPer100g} g`} />
            </div>
          </div>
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
