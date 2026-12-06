import { Bell } from 'lucide-react'
import type { Metadata } from 'next'
import { EmptyState } from '@/components/common/empty-state'
import { PageHeader } from '@/components/common/page-header'

export const metadata: Metadata = {
  title: 'Reminders',
}

export default function RemindersPage() {
  return (
    <>
      <PageHeader
        title="Reminders"
        description="Dose times from your prescriptions, so you can keep track of each medicine."
      />
      <EmptyState
        icon={Bell}
        title="No reminders scheduled"
        description="When a medicine has dose times, its reminders appear here in order."
      />
    </>
  )
}
