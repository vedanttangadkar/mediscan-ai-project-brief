import { FolderKanban } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import type { Project, ProjectStatus } from '@/lib/projects/types'

const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: 'Active',
  completed: 'Completed',
  archived: 'Archived',
}

type ProjectCardProps = {
  project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
  const createdOn = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(
    new Date(project.createdAt),
  )
  const prescriptionLabel =
    project.prescriptionCount === 1
      ? '1 prescription'
      : `${project.prescriptionCount} prescriptions`

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Card className="h-full transition-colors group-hover:border-primary">
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <FolderKanban className="size-5" aria-hidden="true" />
          </span>
          <Badge variant="secondary">{STATUS_LABELS[project.status]}</Badge>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <h2 className="font-semibold text-foreground">{project.name}</h2>
          {project.description ? <CardDescription>{project.description}</CardDescription> : null}
          <p className="pt-2 text-sm text-muted-foreground">
            {prescriptionLabel} · Created {createdOn}
          </p>
        </CardContent>
      </Card>
    </Link>
  )
}
