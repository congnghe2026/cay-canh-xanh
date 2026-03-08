export function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-surface-border bg-surface-bg p-4">
      <div className="aspect-square w-full rounded-lg bg-surface-muted" />
      <div className="mt-3 h-4 w-3/4 rounded-md bg-surface-muted" />
      <div className="mt-2 h-4 w-1/2 rounded-md bg-surface-muted" />
      <div className="mt-4 flex gap-2">
        <div className="h-9 flex-1 rounded-md bg-surface-muted" />
        <div className="h-9 w-20 rounded-md bg-surface-muted" />
      </div>
    </div>
  )
}
