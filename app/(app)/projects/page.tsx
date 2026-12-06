import { FolderKanban } from 'lucide-react'
import type { Metadata } from 'next'
import { EmptyState } from '@/components/common/empty-state'
import { PageHeader } from '@/components/common/page-header'
import { CreateProjectForm } from '@/components/projects/create-project-form'
import { ProjectList } from '@/components/projects/project-list'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <section aria-label="Your projects">
          {projects.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description="Create a project to collect the prescriptions and medicines that belong together."
            />
          ) : (
            <ProjectList projects={projects} />
          )}
        </section>
        <aside aria-labelledby="new-project-heading">
          <Card>
            <CardHeader>
              <CardTitle id="new-project-heading">New project</CardTitle>
            </CardHeader>
            <CardContent>
              <CreateProjectForm />
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  )
}
