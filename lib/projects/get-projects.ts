import { createClient } from '@/lib/supabase/server'
import type { Project, ProjectStatus } from '@/lib/projects/types'

type ProjectRow = {
  id: string
  name: string
  description: string | null
  status: ProjectStatus
  created_at: string
}

export async function getProjects(): Promise<Project[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('projects')
    .select('id, name, description, status, created_at')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error('Could not load projects.')
  }

  return (data as ProjectRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status,
    prescriptionCount: 0,
    createdAt: row.created_at,
  }))
}
