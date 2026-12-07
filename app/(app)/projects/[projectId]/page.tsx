import { ArrowLeft, FileSearch } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EmptyState } from '@/components/common/empty-state'
import { PageHeader } from '@/components/common/page-header'
import { SavedPrescriptionList } from '@/components/projects/saved-prescription-list'
import { getProjectDetail } from '@/lib/projects/get-project-detail'

export const metadata: Metadata = {
  title: 'Project',
}

type ProjectDetailPageProps = {
  params: Promise<{ projectId: string }>
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { projectId } = await params
  const project = await getProjectDetail(projectId)

  if (!project) {
    notFound()
  }

  return (
    <>
      <Link
        href="/projects"
        className="inline-flex w-fit items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All projects
      </Link>
      <PageHeader
        title={project.name}
        description={project.description ?? 'Prescriptions and medicines saved to this project.'}
      />
      {project.prescriptions.length === 0 ? (
        <EmptyState
          icon={FileSearch}
          title="No prescriptions saved yet"
          description="Scan a prescription and choose this project to save its medicines here."
        />
      ) : (
        <SavedPrescriptionList prescriptions={project.prescriptions} />
      )}
    </>
  )
}
