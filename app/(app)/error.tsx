'use client'

import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'

type AppErrorProps = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function AppError({ reset }: AppErrorProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card px-6 py-12 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-warning-soft text-warning">
        <AlertTriangle className="size-5" aria-hidden="true" />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <h2 className="font-semibold text-foreground">We could not load this page</h2>
        <p className="text-sm text-muted-foreground">Check your connection and try again. Your records are unchanged.</p>
      </div>
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </div>
  )
}
