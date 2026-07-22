type EmptyStateProps = {
  title: string
  description?: string
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/50 p-6 text-center dark:border-slate-600 dark:bg-slate-800/30">
      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{title}</p>
      {description && (
        <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">{description}</p>
      )}
    </div>
  )
}
