import { ScanLine } from 'lucide-react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

type WelcomeBannerProps = {
  firstName: string
}

export function WelcomeBanner({ firstName }: WelcomeBannerProps) {
  return (
    <section
      aria-labelledby="welcome-heading"
      className="flex flex-col gap-6 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-8"
    >
      <div className="flex max-w-xl flex-col gap-2">
        <h1 id="welcome-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Welcome back, {firstName}
        </h1>
        <p className="text-base text-primary-foreground/90">
          Scan a prescription to see its medicines, dosages, and instructions in plain language.
        </p>
      </div>
      <Link
        href="/scanner"
        className={buttonVariants({ size: 'lg', variant: 'secondary' }) + ' h-11 shrink-0 gap-2 px-5'}
      >
        <ScanLine className="size-5" aria-hidden="true" />
        Scan prescription
      </Link>
    </section>
  )
}
