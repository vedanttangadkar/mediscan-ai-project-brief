import { AuthCard } from '@/components/auth/auth-card'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Link problem',
}

export default function AuthErrorPage() {
  return (
    <AuthCard
      title="This link did not work"
      description="The link may have expired or already been used. Request a new one and try again."
      footer={
        <div className="flex gap-4">
          <Link href="/auth/login" className="font-medium text-primary underline-offset-4 hover:underline">
            Sign in
          </Link>
          <Link
            href="/auth/forgot-password"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Reset password
          </Link>
        </div>
      }
    >
      <p className="text-sm text-muted-foreground">
        For your security, each link works only once.
      </p>
    </AuthCard>
  )
}
