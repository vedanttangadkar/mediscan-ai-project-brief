'use client'

import { AlertTriangle, CheckCircle2, Loader2, Save } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { MedicineReviewCard } from '@/components/scanner/medicine-review-card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import type { ExtractedMedicine } from '@/lib/prescriptions/types'
import { savePrescription, type MedicineToSave } from '@/lib/projects/save-prescription'

export type ProjectOption = {
  id: string
  name: string
}

type MedicineReviewListProps = {
  medicines: ExtractedMedicine[]
  projects: ProjectOption[]
  sourceFileName: string
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export function MedicineReviewList({
  medicines: initialMedicines,
  projects,
  sourceFileName,
}: MedicineReviewListProps) {
  const [medicines, setMedicines] = useState(initialMedicines)
  const [checkedIds, setCheckedIds] = useState<ReadonlySet<string>>(() => new Set())
  const [projectId, setProjectId] = useState(projects[0]?.id ?? '')
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [saveError, setSaveError] = useState<string | null>(null)

  const allChecked = medicines.every((medicine) => checkedIds.has(medicine.id))
  const isSaving = saveStatus === 'saving'
  const isSaved = saveStatus === 'saved'
  const canSave = allChecked && projectId !== '' && !isSaving && !isSaved
  const savedProjectName = projects.find((project) => project.id === projectId)?.name

  // Any edit invalidates that medicine's check.
  function updateMedicine(updated: ExtractedMedicine) {
    setMedicines((current) =>
      current.map((medicine) => (medicine.id === updated.id ? updated : medicine)),
    )
    setCheckedIds((current) => withoutId(current, updated.id))
  }

  function setMedicineChecked(id: string, checked: boolean) {
    setCheckedIds((current) => (checked ? withId(current, id) : withoutId(current, id)))
  }

  async function handleSave() {
    setSaveStatus('saving')
    setSaveError(null)

    const result = await savePrescription({
      projectId,
      sourceFileName,
      medicines: medicines.map(toMedicineToSave),
    })

    if (result.status === 'saved') {
      setSaveStatus('saved')
      return
    }

    setSaveStatus('error')
    setSaveError(result.message)
  }

  function statusMessage() {
    if (isSaved) return `Saved to ${savedProjectName ?? 'your project'}.`
    if (!allChecked) return 'Check each medicine against the prescription to save it.'
    return projects.length > 0 ? 'Choose a project, then save.' : 'Create a project to save this prescription.'
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Correct any field that differs from your prescription. Leave a field empty if the prescription does not
        state it.
      </p>

      <fieldset disabled={isSaving || isSaved} className="flex min-w-0 flex-col gap-4 border-0 p-0">
        <legend className="sr-only">Medicines from this prescription</legend>
        {medicines.map((medicine) => (
          <MedicineReviewCard
            key={medicine.id}
            medicine={medicine}
            isChecked={checkedIds.has(medicine.id)}
            onMedicineChange={updateMedicine}
            onCheckedChange={(checked) => setMedicineChecked(medicine.id, checked)}
          />
        ))}
      </fieldset>

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
        {projects.length === 0 ? (
          <p className="text-sm text-foreground">
            No projects yet.{' '}
            <Link href="/projects" className="font-medium text-primary underline-offset-4 hover:underline">
              Create a project
            </Link>{' '}
            to save prescriptions.
          </p>
        ) : (
          <div className="flex flex-col gap-2 sm:max-w-sm">
            <label htmlFor="save-project" className="text-sm font-medium text-foreground">
              Save to project
            </label>
            <select
              id="save-project"
              value={projectId}
              onChange={(event) => setProjectId(event.target.value)}
              disabled={isSaving || isSaved}
              className="h-11 rounded-md border border-input bg-background px-3 text-sm text-foreground disabled:opacity-50"
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="flex items-center gap-2 text-sm text-foreground">
            {isSaved ? <CheckCircle2 className="size-4 text-primary" aria-hidden="true" /> : null}
            {statusMessage()}
          </p>
          <Button type="button" size="lg" className="h-11" disabled={!canSave} onClick={handleSave}>
            {isSaving ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
            {isSaving ? 'Saving...' : 'Save to project'}
          </Button>
        </div>

        {saveError ? (
          <Alert variant="destructive" role="alert">
            <AlertTriangle aria-hidden="true" />
            <AlertDescription>{saveError}</AlertDescription>
          </Alert>
        ) : null}
      </div>
    </div>
  )
}

function toMedicineToSave(medicine: ExtractedMedicine): MedicineToSave {
  return {
    medicineName: medicine.medicineName,
    activeIngredient: medicine.activeIngredient,
    strength: medicine.strength,
    dosageAsWritten: medicine.dosageAsWritten,
    frequencyAsWritten: medicine.frequencyAsWritten,
    duration: medicine.duration,
    doctorInstructions: medicine.doctorInstructions,
  }
}

function withId(ids: ReadonlySet<string>, id: string) {
  return new Set(ids).add(id)
}

function withoutId(ids: ReadonlySet<string>, id: string) {
  const next = new Set(ids)
  next.delete(id)
  return next
}
