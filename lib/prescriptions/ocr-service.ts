import type { PrescriptionScanResult } from '@/lib/prescriptions/types'

export class OcrNotConfiguredError extends Error {
  constructor() {
    super('Prescription reading is not available yet.')
    this.name = 'OcrNotConfiguredError'
  }
}

// Boundary for the OCR provider. The provider call, its server-side credentials,
// and result storage arrive in the backend phase. Until then this rejects rather
// than returning invented medicine data.
export async function extractPrescription(
  _file: File,
  _options: { requestVerification: boolean },
): Promise<PrescriptionScanResult> {
  throw new OcrNotConfiguredError()
}
