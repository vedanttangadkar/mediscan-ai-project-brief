import { Pill, ScanLine } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { EmptyState } from '@/components/common/empty-state'
import { PageHeader } from '@/components/common/page-header'
import { buttonVariants } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Medicines',
}

export default function MedicinesPage() {
  return (
    <>
      <PageHeader
        title="Medicines"
        description="Every medicine from your prescriptions, with its dosage, timing, and instructions in plain language."
      />
      <EmptyState
        icon={Pill}
        title="No medicines yet"
        description="Scan a prescription and its medicines will be listed here."
        action={
          <Link href="/scanner" className={buttonVariants({ variant: 'default' }) + ' gap-2'}>
            <ScanLine className="size-4" aria-hidden="true" />
            Scan a prescription
          </Link>
        }
      />
    </>
  )
}
