export default function AppLoading() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">Loading...</span>
      <div className="h-9 w-64 animate-pulse rounded-lg bg-border" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-28 animate-pulse rounded-2xl bg-border" />
        <div className="h-28 animate-pulse rounded-2xl bg-border" />
        <div className="h-28 animate-pulse rounded-2xl bg-border" />
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-border" />
    </div>
  )
}
