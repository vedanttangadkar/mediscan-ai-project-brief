import type { Metadata } from 'next'
import { PageHeader } from '@/components/common/page-header'
import { PrescriptionScanner } from '@/components/scanner/prescription-scanner'
import { getProjects } from '@/lib/projects/get-projects'

export const metadata: Metadata = {
  title: 'Scan prescription',
}

export default async function ScannerPage() {
  const projects = await getProjects()

  return (
    <>
      <PageHeader
        title="Scan prescription"
        description="Upload or photograph a prescription to read its medicines, dosages, and instructions. Review every result with your pharmacist before taking a medicine."
      />
      <PrescriptionScanner projects={projects.map(({ id, name }) => ({ id, name }))} />
    </>
  )
}
