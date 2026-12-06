'use client'

import { CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { MedicineReviewCard } from '@/components/scanner/medicine-review-card'
import { Button } from '@/components/ui/button'
import type { ExtractedMedicine } from '@/lib/prescriptions/types'

type MedicineReviewListProps = {
  medicines: ExtractedMedicine[]
}

export function MedicineReviewList({ medicines: initialMedicines }: MedicineReviewListProps) {
  const [medicines, setMedicines] = useState(initialMedicines)
  const [checkedIds, setCheckedIds] = useState<ReadonlySet<string>>(() => new Set())
  const [isConfirmed, setIsConfirmed] = useState(false)

  const allChecked = medicines.every((medicine) => checkedIds.has(medicine.id))

  // Any edit invalidates that medicine's check and the overall confirmation.
  function updateMedicine(updated: ExtractedMedicine) {
    setMedicines((current) =>
      current.map((medicine) => (medicine.id === updated.id ? updated : medicine)),
    )
    setCheckedIds((current) => withoutId(current, updated.id))
    setIsConfirmed(false)
  }

  function setMedicineChecked(id: string, checked: boolean) {
    setCheckedIds((current) => (checked ? withId(current, id) : withoutId(current, id)))
    setIsConfirmed(false)
  }

  function statusMessage() {
    if (isConfirmed) return 'Medicines confirmed.'
    if (allChecked) return 'Confirm when every medicine is correct.'
    return 'Check each medicine against the prescription to confirm it.'
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Correct any field that differs from your prescription. Leave a field empty if the prescription does not
        state it.
      </p>

      {medicines.map((medicine) => (
        <MedicineReviewCard
          key={medicine.id}
          medicine={medicine}
          isChecked={checkedIds.has(medicine.id)}
          onMedicineChange={updateMedicine}
          onCheckedChange={(checked) => setMedicineChecked(medicine.id, checked)}
        />
      ))}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
        <p role="status" aria-live="polite" className="flex items-center gap-2 text-sm text-foreground">
          {isConfirmed ? <CheckCircle2 className="size-4 text-primary" aria-hidden="true" /> : null}
          {statusMessage()}
        </p>
        <Button
          type="button"
          size="lg"
          className="h-11"
          disabled={!allChecked || isConfirmed}
          onClick={() => setIsConfirmed(true)}
        >
          Confirm medicines
        </Button>
      </div>
    </div>
  )
}

function withId(ids: ReadonlySet<string>, id: string) {
  return new Set(ids).add(id)
}

function withoutId(ids: ReadonlySet<string>, id: string) {
  const next = new Set(ids)
  next.delete(id)
  return next
}
