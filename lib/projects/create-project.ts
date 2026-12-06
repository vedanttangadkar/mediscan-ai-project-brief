'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

export type CreateProjectFieldName = 'name' | 'description'

export type CreateProjectState = {
  status: 'idle' | 'success' | 'error'
  message: string | null
  fieldErrors: Partial<Record<CreateProjectFieldName, string>>
}

export const initialCreateProjectState: CreateProjectState = {
  status: 'idle',
  message: null,
  fieldErrors: {},
}

const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a project name.')
    .max(120, 'Keep the name under 120 characters.'),
  description: z
    .string()
    .trim()
    .max(500, 'Keep the description under 500 characters.'),
})

export async function createProject(
  _previousState: CreateProjectState,
  formData: FormData,
): Promise<CreateProjectState> {
  const parsed = createProjectSchema.safeParse({
    name: String(formData.get('name') ?? ''),
    description: String(formData.get('description') ?? ''),
  })

  if (!parsed.success) {
    const fieldErrors: CreateProjectState['fieldErrors'] = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]
      if (field === 'name' || field === 'description') {
        fieldErrors[field] = issue.message
      }
    }
    return { status: 'error', message: null, fieldErrors }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return {
      status: 'error',
      message: 'Sign in again to create a project.',
      fieldErrors: {},
    }
  }

  const { name, description } = parsed.data
  const { error } = await supabase.from('projects').insert({
    user_id: user.id,
    name,
    description: description || null,
    status: 'active',
  })

  if (error) {
    return {
      status: 'error',
      message: 'We could not create the project. Try again.',
      fieldErrors: {},
    }
  }

  revalidatePath('/projects')
  return {
    status: 'success',
    message: `Created "${name}".`,
    fieldErrors: {},
  }
}
