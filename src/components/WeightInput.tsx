type WeightInputProps = {
  name: string
  onNameChange: (value: string) => void
  goal: string
  onGoalChange: (value: string) => void
  weight: string
  onWeightChange: (value: string) => void
  error: string | null
  onCalculate: () => void
  onReset: () => void
}

const GOAL_OPTIONS = ['Maintenance', 'Fat Loss', 'Muscle Gain']

export function WeightInput({
  name,
  onNameChange,
  goal,
  onGoalChange,
  weight,
  onWeightChange,
  error,
  onCalculate,
  onReset,
}: WeightInputProps) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      onCalculate()
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="weight"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Body Weight
          </label>
          <div className="relative">
            <input
              id="weight"
              type="text"
              inputMode="decimal"
              placeholder="e.g. 72.5"
              value={weight}
              onChange={(e) => onWeightChange(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby={error ? 'weight-error' : undefined}
              className={`w-full rounded-xl border bg-white px-4 py-3 pr-14 text-base text-slate-900 outline-none transition focus:ring-2 dark:bg-slate-900 dark:text-slate-50 ${
                error
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200 dark:border-red-500 dark:focus:ring-red-900'
                  : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200 dark:border-slate-600 dark:focus:border-slate-300 dark:focus:ring-slate-700'
              }`}
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400 dark:text-slate-500">
              kg
            </span>
          </div>
          {error && (
            <p
              id="weight-error"
              role="alert"
              className="mt-2 text-sm font-medium text-red-600 dark:text-red-400"
            >
              {error}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Name <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="name"
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-50 dark:focus:border-slate-300 dark:focus:ring-slate-700"
          />
        </div>

        <div>
          <label
            htmlFor="goal"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Goal <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <select
            id="goal"
            value={goal}
            onChange={(e) => onGoalChange(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-50 dark:focus:border-slate-300 dark:focus:ring-slate-700"
          >
            <option value="">No goal selected</option>
            {GOAL_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onCalculate}
          className="min-h-[48px] flex-1 rounded-xl bg-slate-900 px-6 py-3 text-base font-semibold text-white transition hover:bg-slate-700 active:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
        >
          Calculate
        </button>
        <button
          type="button"
          onClick={onReset}
          className="min-h-[48px] flex-1 rounded-xl border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-700 transition hover:bg-slate-50 active:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Reset
        </button>
      </div>
    </div>
  )
}
