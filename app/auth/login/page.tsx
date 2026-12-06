import { AuthCard } from '@/components/auth/auth-card'
import { LoginForm } from '@/components/auth/login-form'
import { getSafeNextPath } from '@/lib/supabase/safe-next-path'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Sign in',
}

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams

  return (
    <AuthCard
      title="Sign in"
      description="Access your prescriptions, medicines, and reminders."
      footer={
        <p>
          New to MediScan AI?{' '}
          <Link href="/auth/sign-up" className="font-medium text-primary underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      }
    >
      <LoginForm nextPath={getSafeNextPath(next)} />
    </AuthCard>
  )
}
