import { Bell, FileText, Pill } from 'lucide-react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { StatCard } from '@/components/dashboard/stat-card'
import { WelcomeBanner } from '@/components/dashboard/welcome-banner'
import {
  CurrentMedicinesPanel,
  MedicalHistoryPanel,
  RecentUploadsPanel,
  UpcomingRemindersPanel,
} from '@/components/dashboard/dashboard-panels'
import { getPatientProfile } from '@/lib/profile/get-patient-profile'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Dashboard',
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const profile = await getPatientProfile(user.id)
  const firstName = profile?.full_name.trim().split(/\s+/)[0] || 'there'

  return (
    <>
      <WelcomeBanner firstName={firstName} />

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Active medicines"
          value="0"
          helper="Counted from your scanned prescriptions"
          icon={Pill}
        />
        <StatCard
          label="Doses due today"
          value="0"
          helper="Reminders appear once you add a medicine"
          icon={Bell}
        />
        <StatCard
          label="Prescriptions saved"
          value="0"
          helper="Scans you save are kept in your history"
          icon={FileText}
        />
      </section>

      <section aria-label="Overview" className="grid gap-6 lg:grid-cols-2">
        <CurrentMedicinesPanel />
        <UpcomingRemindersPanel />
        <RecentUploadsPanel />
        <MedicalHistoryPanel />
      </section>
    </>
  )
}
