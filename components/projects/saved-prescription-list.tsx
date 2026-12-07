import { FileText } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { SavedMedicine, SavedPrescription } from '@/lib/projects/get-project-detail'

type DetailField = {
  key: Exclude<keyof SavedMedicine, 'id' | 'medicineName'>
  label: string
}

const DETAIL_FIELDS: DetailField[] = [
  { key: 'activeIngredient', label: 'Active ingredient' },
  { key: 'strength', label: 'Strength' },
  { key: 'dosageAsWritten', label: 'Dosage' },
  { key: 'frequencyAsWritten', label: 'Frequency' },
  { key: 'duration', label: 'Duration' },
  { key: 'doctorInstructions', label: 'Instructions' },
]

type SavedPrescriptionListProps = {
  prescriptions: SavedPrescription[]
}

export function SavedPrescriptionList({ prescriptions }: SavedPrescriptionListProps) {
  return (
    <div className="flex flex-col gap-4">
      {prescriptions.map((prescription) => {
        const savedOn = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(
          new Date(prescription.createdAt),
        )
        const medicineCount = prescription.medicines.length

        return (
          <Card key={prescription.id} className="rounded-2xl shadow-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="size-4 text-primary" aria-hidden="true" />
                <span className="truncate">{prescription.sourceFileName}</span>
              </CardTitle>
              <CardDescription>
                Saved {savedOn} · {medicineCount} {medicineCount === 1 ? 'medicine' : 'medicines'}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {prescription.medicines.map((medicine) => (
                <section
                  key={medicine.id}
                  aria-label={medicine.medicineName ?? 'Medicine'}
                  className="flex flex-col gap-2 border-t border-border pt-4 first:border-t-0 first:pt-0"
                >
                  <h3 className="font-medium text-foreground">{medicine.medicineName ?? 'Name not stated'}</h3>
                  <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                    {DETAIL_FIELDS.map(({ key, label }) => (
                      <div key={key} className="flex flex-col gap-0.5">
                        <dt className="text-sm text-muted-foreground">{label}</dt>
                        <dd className="text-sm text-foreground">{medicine[key] ?? 'Not stated'}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
