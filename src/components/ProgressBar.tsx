type ProgressBarProps = {
  label: string
  consumedText: string
  targetText: string
  percent: number
  isOverTarget: boolean
  overText?: string
}

// Visual fill is clamped to 0–100%, but the real consumed/target text and an
// explicit "Over target" label always show the true state — color is never
// the only signal.
export function ProgressBar({
  label,
  consumedText,
  targetText,
  percent,
  isOverTarget,
  overText,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percent))

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
        <span className="text-sm text-slate-500 dark:text-slate-400">
          {consumedText} <span className="text-slate-400 dark:text-slate-500">/ {targetText}</span>
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"
      >
        <div
          className={`h-full rounded-full transition-[width] ${
            isOverTarget ? 'bg-amber-500' : 'bg-slate-900 dark:bg-slate-100'
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {isOverTarget && overText && (
        <p className="mt-1 text-xs font-medium text-amber-600 dark:text-amber-400">{overText}</p>
      )}
    </div>
  )
}
