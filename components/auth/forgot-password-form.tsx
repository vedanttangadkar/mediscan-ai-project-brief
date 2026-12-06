'use client'

import { useState, type FormEvent } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getAuthRedirectUrl } from '@/lib/supabase/auth-redirect'
import { createClient } from '@/lib/supabase/client'

export function ForgotPasswordForm() {
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)
  const [isSent, setIsSent] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim()

    if (!email) {
      setErrorMessage('Enter the email address for your account.')
      return
    }

    setIsPending(true)
    setErrorMessage(null)

    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getAuthRedirectUrl('/auth/update-password'),
    })

    setIsPending(false)

    if (error?.code === 'over_email_send_rate_limit') {
      setErrorMessage('Please wait a minute before requesting another link.')
      return
    }
    if (error) {
      setErrorMessage('We could not send a reset link right now. Try again in a moment.')
      return
    }

    setIsSent(true)
  }

  if (isSent) {
    return (
      <Alert role="status">
        <AlertDescription>
          If an account exists for that email, a reset link is on its way. The link expires after a short time.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {errorMessage ? (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required className="h-11" />
      </div>

      <Button type="submit" size="lg" className="h-11 w-full" disabled={isPending}>
        {isPending ? 'Sending link...' : 'Send reset link'}
      </Button>
    </form>
  )
}
