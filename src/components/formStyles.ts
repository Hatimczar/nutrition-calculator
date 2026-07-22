export const fieldLabelClass =
  'mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200'

export const fieldErrorClass = 'mt-1.5 text-xs font-medium text-red-600 dark:text-red-400'

export function fieldInputClass(hasError: boolean): string {
  return `w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:ring-2 dark:bg-slate-900 dark:text-slate-50 ${
    hasError
      ? 'border-red-400 focus:border-red-500 focus:ring-red-200 dark:border-red-500 dark:focus:ring-red-900'
      : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200 dark:border-slate-600 dark:focus:border-slate-300 dark:focus:ring-slate-700'
  }`
}

export const primaryButtonClass =
  'min-h-[48px] rounded-xl bg-slate-900 px-6 py-3 text-base font-semibold text-white transition hover:bg-slate-700 active:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white disabled:cursor-not-allowed disabled:opacity-50'

export const secondaryButtonClass =
  'min-h-[48px] rounded-xl border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-700 transition hover:bg-slate-50 active:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'

export const cardClass =
  'rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800'
