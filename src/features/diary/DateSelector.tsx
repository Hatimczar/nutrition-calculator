import { formatDateKeyForDisplay, shiftDateKey, todayKey } from '../../utils/dates'

type DateSelectorProps = {
  dateKey: string
  onChange: (dateKey: string) => void
}

export function DateSelector({ dateKey, onChange }: DateSelectorProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => onChange(shiftDateKey(dateKey, -1))}
        aria-label="Previous day"
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        &larr;
      </button>

      <div className="flex flex-1 items-center gap-2">
        <span className="min-w-[9rem] text-center text-base font-semibold text-slate-900 dark:text-slate-50">
          {formatDateKeyForDisplay(dateKey)}
        </span>
        <input
          type="date"
          value={dateKey}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
          aria-label="Select date"
        />
      </div>

      <button
        type="button"
        onClick={() => onChange(shiftDateKey(dateKey, 1))}
        aria-label="Next day"
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        &rarr;
      </button>

      {dateKey !== todayKey() && (
        <button
          type="button"
          onClick={() => onChange(todayKey())}
          className="min-h-[44px] rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Today
        </button>
      )}
    </div>
  )
}
