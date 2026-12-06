import { UserRound } from 'lucide-react'
import Link from 'next/link'
import { BrandMark } from '@/components/layout/brand-mark'

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-card px-4 py-3 lg:hidden">
      <BrandMark />
      <Link
        href="/profile"
        aria-label="Open patient profile"
        className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground"
      >
        <UserRound className="size-5" aria-hidden="true" />
      </Link>
    </header>
  )
}
