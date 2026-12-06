import { redirect } from 'next/navigation'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav'
import { MobileHeader } from '@/components/layout/mobile-header'
import { getPatientProfile } from '@/lib/profile/get-patient-profile'
import { createClient } from '@/lib/supabase/server'

export default async function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const profile = await getPatientProfile(user.id)
  const metadataName = typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : ''
  const displayName = profile?.full_name || metadataName || user.email || 'Patient'

  return (
    <div className="flex min-h-dvh bg-muted">
      <AppSidebar displayName={displayName} email={user.email ?? ''} />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />
        <main className="flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-10">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">{children}</div>
        </main>
      </div>

      <MobileBottomNav />
    </div>
  )
}
