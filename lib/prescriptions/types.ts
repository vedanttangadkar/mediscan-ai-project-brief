export const PRESCRIPTION_FIELDS = [
  'medicineName',
  'activeIngredient',
  'strength',
  'dosageAsWritten',
  'frequencyAsWritten',
  'duration',
  'doctorInstructions',
] as const

export type PrescriptionField = (typeof PRESCRIPTION_FIELDS)[number]

export type VerificationStatus = 'not_requested' | 'requested' | 'verified'

export type ConfidenceLevel = 'high' | 'medium' | 'low'

// Null means the prescription does not state the value. It must never be filled in by inference.
export type ExtractedMedicine = {
  id: string
  medicineName: string | null
  activeIngredient: string | null
  strength: string | null
  dosageAsWritten: string | null
  frequencyAsWritten: string | null
  duration: string | null
  doctorInstructions: string | null
  ocrConfidence: number | null
  confidenceLevel: ConfidenceLevel | null
  sourceLineImage: string | null
  verificationStatus: VerificationStatus
  uncertainFields: PrescriptionField[]
}

export type PrescriptionScanResult = {
  medicines: ExtractedMedicine[]
}
