import { FolderKanban } from 'lucide-react'
import type { Metadata } from 'next'
import { EmptyState } from '@/components/common/empty-state'
import { PageHeader } from '@/components/common/page-header'
import { ProjectList } from '@/components/projects/project-list'
import { getProjects } from '@/lib/projects/get-projects'

export const metadata: Metadata = {
  title: 'Projects',
}

export default async function ProjectsPage() {
  const projects = await getProjects()

  return (
    <>
      <PageHeader
        title="Projects"
        description="Group related prescriptions into one project, such as a treatment course or a family member's care plan."
      />
      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Projects collect the prescriptions and medicines that belong together."
        />
      ) : (
        <ProjectList projects={projects} />
      )}
    </>
  )
}
