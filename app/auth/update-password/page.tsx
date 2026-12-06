import { AuthCard } from '@/components/auth/auth-card'
import { UpdatePasswordForm } from '@/components/auth/update-password-form'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Choose a new password',
}

export default function UpdatePasswordPage() {
  return (
    <AuthCard
      title="Choose a new password"
      description="Enter a new password for your MediScan AI account."
    >
      <UpdatePasswordForm />
    </AuthCard>
  )
}
