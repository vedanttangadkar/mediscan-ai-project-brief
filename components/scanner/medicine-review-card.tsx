import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  PRESCRIPTION_FIELDS,
  type ConfidenceLevel,
  type ExtractedMedicine,
  type PrescriptionField,
  type VerificationStatus,
} from '@/lib/prescriptions/types'
import { cn } from '@/lib/utils'

const FIELD_LABELS: Record<PrescriptionField, string> = {
  medicineName: 'Medicine name',
  activeIngredient: 'Active ingredient',
  strength: 'Strength',
  dosageAsWritten: 'Dosage as written',
  frequencyAsWritten: 'Frequency as written',
  duration: 'Duration',
  doctorInstructions: "Doctor's instructions",
}

const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  not_requested: 'Not verified by a professional',
  requested: 'Verification requested',
  verified: 'Verified by a professional',
}

const CONFIDENCE_LABELS: Record<ConfidenceLevel, string> = {
  high: 'High confidence',
  medium: 'Needs confirmation',
  low: 'Low confidence',
}

const WIDE_FIELDS: PrescriptionField[] = ['doctorInstructions']

type MedicineReviewCardProps = {
  medicine: ExtractedMedicine
  isChecked: boolean
  onMedicineChange: (medicine: ExtractedMedicine) => void
  onCheckedChange: (checked: boolean) => void
}

export function MedicineReviewCard({
  medicine,
  isChecked,
  onMedicineChange,
  onCheckedChange,
}: MedicineReviewCardProps) {
  const unclearCount = medicine.uncertainFields.length
  const confidencePercent =
    medicine.ocrConfidence === null ? null : Math.round(medicine.ocrConfidence * 100)

  function handleFieldChange(field: PrescriptionField, value: string) {
    // Empty input means the value is not stated, so store null rather than an empty string.
    const updated: ExtractedMedicine = {
      ...medicine,
      [field]: value.trim() === '' ? null : value,
    }
    onMedicineChange(updated)
  }

  return (
    <Card className="rounded-xl shadow-none">
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <CardTitle className="text-lg">{medicine.medicineName ?? 'Medicine not stated'}</CardTitle>
          <CardDescription>
            {medicine.confidenceLevel ? `${CONFIDENCE_LABELS[medicine.confidenceLevel]} · ` : null}
            {VERIFICATION_LABELS[medicine.verificationStatus]}
            {confidencePercent === null ? '' : ` · Reading confidence ${confidencePercent}%`}
          </CardDescription>
        </div>
        {unclearCount > 0 ? (
          <Badge variant="outline" className="shrink-0 border-warning text-warning">
            {unclearCount} unclear
          </Badge>
        ) : null}
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {PRESCRIPTION_FIELDS.map((field) => {
            const inputId = `medicine-${medicine.id}-${field}`
            const isUnclear = medicine.uncertainFields.includes(field)

            return (
              <div
                key={field}
                className={cn('flex flex-col gap-2', WIDE_FIELDS.includes(field) && 'sm:col-span-2')}
              >
                <Label htmlFor={inputId} className="flex items-center justify-between gap-2">
                  {FIELD_LABELS[field]}
                  {isUnclear ? <span className="text-xs font-medium text-warning">Unclear</span> : null}
                </Label>
                <Input
                  id={inputId}
                  value={medicine[field] ?? ''}
                  placeholder="Not stated on prescription"
                  onChange={(event) => handleFieldChange(field, event.target.value)}
                  className={cn(isUnclear && 'border-warning bg-warning-soft')}
                />
              </div>
            )
          })}
        </div>

        {medicine.sourceLineImage ? (
          <figure className="flex flex-col gap-2 rounded-lg border border-border bg-muted p-3">
            <figcaption className="text-sm text-muted-foreground">
              Original prescription line. Compare it with the fields above.
            </figcaption>
            <img
              src={medicine.sourceLineImage}
              alt={`Cropped prescription line for ${medicine.medicineName ?? 'an unnamed medicine'}`}
              className="max-h-24 w-auto max-w-full object-contain"
            />
          </figure>
        ) : null}

        <label className="flex items-start gap-3 rounded-lg border border-border p-4 text-sm text-foreground">
          <input
            type="checkbox"
            checked={isChecked}
            onChange={(event) => onCheckedChange(event.target.checked)}
            className="mt-0.5 size-4 accent-primary"
          />
          <span>I checked every field above against the prescription.</span>
        </label>
      </CardContent>
    </Card>
  )
}
