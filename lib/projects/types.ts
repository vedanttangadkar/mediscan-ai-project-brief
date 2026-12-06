export type ProjectStatus = 'active' | 'completed' | 'archived'

export type Project = {
  id: string
  name: string
  description: string | null
  status: ProjectStatus
  prescriptionCount: number
  createdAt: string
}
