'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

const PHONE_PATTERN = /^[+0-9()\-\s]{6,30}$/

type ProfileFormProps = {
  userId: string
  initialValues: {
    fullName: string
    dateOfBirth: string
    phone: string
  }
}

export function ProfileForm({ userId, initialValues }: ProfileFormProps) {
  const router = useRouter()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const fullName = String(formData.get('fullName') ?? '').trim()
    const dateOfBirth = String(formData.get('dateOfBirth') ?? '')
    const phone = String(formData.get('phone') ?? '').trim()

    if (fullName.length < 2 || fullName.length > 120) {
      setErrorMessage('Enter your full name (2 to 120 characters).')
      return
    }
    if (dateOfBirth && new Date(dateOfBirth) > new Date()) {
      setErrorMessage('Date of birth cannot be in the future.')
      return
    }
    if (phone && !PHONE_PATTERN.test(phone)) {
      setErrorMessage('Enter a valid phone number, or leave it blank.')
      return
    }

    setIsPending(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    const supabase = createClient()
    const { error } = await supabase.from('patient_profiles').upsert({
      id: userId,
      full_name: fullName,
      date_of_birth: dateOfBirth || null,
      phone: phone || null,
      updated_at: new Date().toISOString(),
    })

    setIsPending(false)

    if (error) {
      setErrorMessage('We could not save your profile. Try again in a moment.')
      return
    }

    setSuccessMessage('Your profile is saved.')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {errorMessage ? (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      ) : null}
      {successMessage ? (
        <Alert role="status">
          <AlertDescription>{successMessage}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input
            id="fullName"
            name="fullName"
            autoComplete="name"
            defaultValue={initialValues.fullName}
            required
            maxLength={120}
            className="h-11"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="dateOfBirth">Date of birth</Label>
          <Input
            id="dateOfBirth"
            name="dateOfBirth"
            type="date"
            autoComplete="bday"
            defaultValue={initialValues.dateOfBirth}
            className="h-11"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="phone">Phone (optional)</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            defaultValue={initialValues.phone}
            className="h-11"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" size="lg" className="h-11 px-6" disabled={isPending}>
          {isPending ? 'Saving...' : 'Save profile'}
        </Button>
      </div>
    </form>
  )
}
