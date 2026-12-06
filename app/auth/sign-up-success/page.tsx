import { AuthCard } from '@/components/auth/auth-card'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Check your email',
}

export default function SignUpSuccessPage() {
  return (
    <AuthCard
      title="Check your email"
      description="We sent a confirmation link to your inbox. Open it to activate your account, then sign in."
      footer={
        <Link href="/auth/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      }
    >
      <p className="text-sm text-muted-foreground">
        Did not receive it? Check your spam folder, then try creating the account again.
      </p>
    </AuthCard>
  )
}
