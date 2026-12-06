import { Pill } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type AuthCardProps = {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-muted px-4 py-10">
      <Link href="/" className="flex items-center gap-2 text-lg font-semibold text-foreground">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Pill className="size-5" aria-hidden="true" />
        </span>
        MediScan AI
      </Link>

      <Card className="w-full max-w-md rounded-2xl shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl">{title}</CardTitle>
          <CardDescription className="text-base text-muted-foreground">{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
        {footer ? (
          <CardFooter className="justify-center text-sm text-muted-foreground">{footer}</CardFooter>
        ) : null}
      </Card>

      <p className="max-w-md text-center text-sm text-muted-foreground">
        MediScan AI provides general information only. It does not replace your doctor or pharmacist.
      </p>
    </main>
  )
}
