import { Bell, ClipboardList, FileText, Pill } from 'lucide-react'
import Link from 'next/link'
import { EmptyState } from '@/components/common/empty-state'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

function DashboardPanel({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <Card className="rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

export function CurrentMedicinesPanel() {
  return (
    <DashboardPanel title="Current medicines" description="Medicines from your active prescriptions.">
      <EmptyState
        icon={Pill}
        title="No medicines yet"
        description="Medicines you scan will appear here with their dosage and instructions."
        action={
          <Link href="/scanner" className={buttonVariants({ variant: 'outline' })}>
            Scan a prescription
          </Link>
        }
      />
    </DashboardPanel>
  )
}

export function UpcomingRemindersPanel() {
  return (
    <DashboardPanel title="Upcoming reminders" description="Doses scheduled for the next 24 hours.">
      <EmptyState
        icon={Bell}
        title="No reminders scheduled"
        description="Once you have a prescription, dose times show up here so you never miss one."
      />
    </DashboardPanel>
  )
}

export function RecentUploadsPanel() {
  return (
    <DashboardPanel title="Recent scans" description="Your latest prescription uploads.">
      <EmptyState
        icon={FileText}
        title="No scans yet"
        description="Upload a JPG, PNG, or PDF photo of a prescription to get started."
        action={
          <Link href="/scanner" className={buttonVariants({ variant: 'outline' })}>
            Upload a prescription
          </Link>
        }
      />
    </DashboardPanel>
  )
}

export function MedicalHistoryPanel() {
  return (
    <DashboardPanel title="Medical history" description="Prescriptions and records saved to your account.">
      <EmptyState
        icon={ClipboardList}
        title="Your history is empty"
        description="Saved prescriptions and medical records will be listed here in date order."
      />
    </DashboardPanel>
  )
}
