type ResultCardProps = {
  label: string
  value: string
  unit: string
  description: string
}

export function ResultCard({ label, value, unit, description }: ResultCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1.5 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
        {value}
        <span className="ml-1.5 text-lg font-medium text-slate-400 dark:text-slate-500">
          {unit}
        </span>
      </p>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{description}</p>
    </div>
  )
}
