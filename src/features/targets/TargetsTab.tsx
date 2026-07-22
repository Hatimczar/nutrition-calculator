import { useState } from 'react'
import { WeightInput } from '../../components/WeightInput'
import { ResultCard } from '../../components/ResultCard'
import { MacroSummary } from '../../components/MacroSummary'
import { calculateNutrition } from '../../utils/nutritionCalculator'
import { validateWeight } from '../../utils/validation'
import { useAppState } from '../../state/AppStateContext'

// This is the original calculator screen, unchanged in behavior — only the
// persistence layer changed (now backed by AppStateContext/localStorage
// instead of purely in-memory state) so the food-tracking features can read
// the same targets.
export function TargetsTab() {
  const { targetName, targetGoal, targetWeightInput, targets, setTargets } = useAppState()
  const [name, setName] = useState(targetName)
  const [goal, setGoal] = useState(targetGoal)
  const [weight, setWeight] = useState(targetWeightInput)
  const [error, setError] = useState<string | null>(null)

  const handleCalculate = () => {
    const validation = validateWeight(weight)

    if (!validation.valid) {
      setError(validation.error)
      setTargets(weight, name, goal, null)
      return
    }

    setError(null)
    const result = calculateNutrition(validation.weightKg)
    setTargets(weight, name, goal, result)
  }

  const handleReset = () => {
    setName('')
    setGoal('')
    setWeight('')
    setError(null)
    setTargets('', '', '', null)
  }

  return (
    <div className="flex flex-col gap-8">
      <WeightInput
        name={name}
        onNameChange={setName}
        goal={goal}
        onGoalChange={setGoal}
        weight={weight}
        onWeightChange={setWeight}
        error={error}
        onCalculate={handleCalculate}
        onReset={handleReset}
      />

      {targets && (
        <>
          {(name || goal) && (
            <div className="-mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
              {name && <span className="font-medium text-slate-700 dark:text-slate-200">{name}</span>}
              {name && goal && <span> &middot; </span>}
              {goal && <span>{goal}</span>}
            </div>
          )}

          <div>
            <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-50">
              Daily Targets
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <ResultCard
                label="Daily Calories"
                value={targets.calories.toLocaleString()}
                unit="kcal"
                description="Estimated daily energy target"
              />
              <ResultCard
                label="Protein"
                value={targets.proteinGrams.toLocaleString()}
                unit="g"
                description="Daily protein target"
              />
              <ResultCard
                label="Carbohydrates"
                value={targets.carbohydrateGrams.toLocaleString()}
                unit="g"
                description="Daily carbohydrate target"
              />
              <ResultCard
                label="Fat"
                value={targets.fatGrams.toLocaleString()}
                unit="g"
                description="Daily fat target"
              />
              <ResultCard
                label="Fiber"
                value={targets.fiberGrams.toLocaleString()}
                unit="g"
                description="Daily fiber target"
              />
              <ResultCard
                label="Water"
                value={targets.waterLitres.toLocaleString()}
                unit="L"
                description="Estimated daily water intake"
              />
            </div>
          </div>

          <MacroSummary result={targets} />
        </>
      )}
    </div>
  )
}
