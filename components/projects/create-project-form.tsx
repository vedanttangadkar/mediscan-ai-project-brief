'use client'

import { useActionState, useEffect, useRef } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  createProject,
  initialCreateProjectState,
} from '@/lib/projects/create-project'

const textareaClassName =
  'border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 min-h-24 w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px] aria-invalid:border-destructive aria-invalid:ring-destructive/20'

export function CreateProjectForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [state, formAction, isPending] = useActionState(
    createProject,
    initialCreateProjectState,
  )

  useEffect(() => {
    if (state.status === 'success') {
      formRef.current?.reset()
    }
  }, [state])

  const nameError = state.fieldErrors.name
  const descriptionError = state.fieldErrors.description

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <Label htmlFor="project-name">Project name</Label>
        <Input
          id="project-name"
          name="name"
          placeholder="For example, Knee surgery recovery"
          autoComplete="off"
          maxLength={120}
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? 'project-name-error' : undefined}
          required
        />
        {nameError ? (
          <p id="project-name-error" className="text-sm text-destructive">
            {nameError}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="project-description">Description (optional)</Label>
        <textarea
          id="project-description"
          name="description"
          rows={3}
          maxLength={500}
          placeholder="What these prescriptions are for"
          className={textareaClassName}
          aria-invalid={descriptionError ? true : undefined}
          aria-describedby={descriptionError ? 'project-description-error' : undefined}
        />
        {descriptionError ? (
          <p id="project-description-error" className="text-sm text-destructive">
            {descriptionError}
          </p>
        ) : null}
      </div>

      {state.message ? (
        <Alert variant={state.status === 'error' ? 'destructive' : 'default'} role="status">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? 'Creating project...' : 'Create project'}
      </Button>
    </form>
  )
}
