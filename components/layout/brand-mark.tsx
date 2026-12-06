import { Pill } from 'lucide-react'
import Link from 'next/link'

export function BrandMark() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5 text-lg font-semibold text-foreground">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Pill className="size-5" aria-hidden="true" />
      </span>
      MediScan AI
    </Link>
  )
}
