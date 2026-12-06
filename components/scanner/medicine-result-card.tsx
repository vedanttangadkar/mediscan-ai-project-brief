import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { ExtractedMedicine, PrescriptionField, VerificationStatus } from '@/lib/prescriptions/types'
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
  not_requested: 'Not verified',
  requested: 'Verification requested',
  verified: 'Verified by a professional',
}

type MedicineResultCardProps = {
  medicine: ExtractedMedicine
}

export function MedicineResultCard({ medicine }: MedicineResultCardProps) {
  const fieldEntries = (Object.keys(FIELD_LABELS) as PrescriptionField[]).map((field) => ({
    field,
    value: medicine[field],
    isUncertain: medicine.uncertainFields.includes(field),
  }))

  return (
    <Card className="rounded-xl shadow-none">
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <CardTitle className="text-lg">{medicine.medicineName ?? 'Medicine not stated'}</CardTitle>
          {medicine.activeIngredient ? (
            <CardDescription>{medicine.activeIngredient}</CardDescription>
          ) : null}
        </div>
        <Badge variant="secondary" className="shrink-0">
          {VERIFICATION_LABELS[medicine.verificationStatus]}
        </Badge>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <dl className="grid gap-3 sm:grid-cols-2">
          {fieldEntries.map(({ field, value, isUncertain }) => (
            <div
              key={field}
              className={cn('flex flex-col gap-1 rounded-lg p-3', isUncertain ? 'bg-warning-soft' : 'bg-muted')}
            >
              <dt className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                {FIELD_LABELS[field]}
                {isUncertain ? <span className="font-medium text-warning">Unclear</span> : null}
              </dt>
              <dd className="font-medium text-foreground">{value ?? 'Not stated on prescription'}</dd>
            </div>
          ))}
        </dl>

        {medicine.ocrConfidence !== null ? (
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span>Reading confidence</span>
            <progress
              className="h-2 w-32 overflow-hidden rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-border [&::-webkit-progress-value]:bg-primary"
              value={Math.round(medicine.ocrConfidence * 100)}
              max={100}
              aria-label="Reading confidence"
            />
            <span className="font-medium text-foreground">{Math.round(medicine.ocrConfidence * 100)}%</span>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
