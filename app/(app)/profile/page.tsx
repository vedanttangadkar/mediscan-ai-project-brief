import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/common/page-header'
import { ProfileForm } from '@/components/profile/profile-form'
import { SignOutButton } from '@/components/layout/sign-out-button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getPatientProfile } from '@/lib/profile/get-patient-profile'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Profile',
}

export default async function ProfilePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const profile = await getPatientProfile(user.id)

  return (
    <>
      <PageHeader
        title="Patient profile"
        description="Keep your details up to date so your records and reminders are accurate."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card className="rounded-2xl shadow-none">
          <CardHeader>
            <CardTitle className="text-lg">Personal details</CardTitle>
            <CardDescription>Used to label your prescriptions and records.</CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm
              userId={user.id}
              initialValues={{
                fullName: profile?.full_name ?? '',
                dateOfBirth: profile?.date_of_birth ?? '',
                phone: profile?.phone ?? '',
              }}
            />
          </CardContent>
        </Card>

        <Card className="h-fit rounded-2xl shadow-none">
          <CardHeader>
            <CardTitle className="text-lg">Account</CardTitle>
            <CardDescription>Signed in as {user.email}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              Sign out when you use a shared device. Your records stay saved to your account.
            </p>
            <SignOutButton className="w-full" />
          </CardContent>
        </Card>
      </div>
    </>
  )
}
