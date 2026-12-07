import { generateText, Output } from 'ai'
import { z } from 'zod'
import {
  PRESCRIPTION_FIELDS,
  type ExtractedMedicine,
  type PrescriptionScanResult,
  type VerificationStatus,
} from '@/lib/prescriptions/types'

// Vercel AI Gateway model ID. Gateway auth is supplied by the runtime, so no provider key is read here.
const PRESCRIPTION_READING_MODEL = 'google/gemini-3.6-flash'
const OCR_SERVICE_TIMEOUT_MS = 60_000

const nullableText = z.string().nullable()

const extractedMedicineSchema = z.object({
  medicineName: nullableText,
  activeIngredient: nullableText,
  strength: nullableText,
  dosageAsWritten: nullableText,
  frequencyAsWritten: nullableText,
  duration: nullableText,
  doctorInstructions: nullableText,
  uncertainFields: z.array(z.enum(PRESCRIPTION_FIELDS)),
})

const prescriptionReadingSchema = z.object({
  medicines: z.array(extractedMedicineSchema),
})

const ocrServiceMedicineSchema = extractedMedicineSchema.extend({
  ocrConfidence: z.number().nullable(),
  confidenceLevel: z.enum(['high', 'medium', 'low']),
  sourceLineImage: nullableText,
})

const ocrServiceResponseSchema = z.object({
  medicines: z.array(ocrServiceMedicineSchema),
})

const SYSTEM_PROMPT = `You read medical prescriptions for a patient-facing medication tracker.

Rules:
- Copy values exactly as they are written on the prescription. Do not correct, expand, or infer anything.
- If a field is not stated on the prescription, return null for it. Never guess a dosage, frequency, or duration.
- Put a field's name in uncertainFields when the text is partly illegible, ambiguous, or you are not sure of the reading.
- Return one entry per medicine line. If the document is not a prescription or lists no medicines, return an empty medicines array.
- Never give medical advice or add information that is not on the document.`

export async function extractPrescription(
  file: File,
  options: { requestVerification: boolean },
): Promise<PrescriptionScanResult> {
  const verificationStatus: VerificationStatus = options.requestVerification ? 'requested' : 'not_requested'

  const ocrServiceMedicines = await extractWithOcrService(file, verificationStatus)
  if (ocrServiceMedicines && ocrServiceMedicines.length > 0) {
    return { medicines: ocrServiceMedicines }
  }

  return { medicines: await extractWithVisionModel(file, verificationStatus) }
}

async function extractWithOcrService(
  file: File,
  verificationStatus: VerificationStatus,
): Promise<ExtractedMedicine[] | null> {
  const serviceUrl = process.env.PRESCRIPTION_OCR_API_URL
  const apiKey = process.env.PRESCRIPTION_OCR_API_KEY
  if (!serviceUrl || !apiKey) {
    return null
  }

  try {
    const body = new FormData()
    body.append('file', file)
    body.append('request_verification', String(verificationStatus === 'requested'))

    const response = await fetch(`${serviceUrl.replace(/\/$/, '')}/analyze-prescription`, {
      method: 'POST',
      headers: { 'X-API-Key': apiKey },
      body,
      signal: AbortSignal.timeout(OCR_SERVICE_TIMEOUT_MS),
    })
    if (!response.ok) {
      console.error(`Prescription OCR service returned ${response.status}; using the vision reader instead.`)
      return null
    }

    const parsed = ocrServiceResponseSchema.safeParse(await response.json())
    if (!parsed.success) {
      console.error('Prescription OCR service returned an unexpected response; using the vision reader instead.')
      return null
    }

    return parsed.data.medicines.map((medicine) => ({
      ...medicine,
      id: crypto.randomUUID(),
      verificationStatus,
    }))
  } catch {
    console.error('Prescription OCR service is unreachable; using the vision reader instead.')
    return null
  }
}

async function extractWithVisionModel(
  file: File,
  verificationStatus: VerificationStatus,
): Promise<ExtractedMedicine[]> {
  const fileBytes = new Uint8Array(await file.arrayBuffer())

  const { output } = await generateText({
    model: PRESCRIPTION_READING_MODEL,
    system: SYSTEM_PROMPT,
    output: Output.object({ schema: prescriptionReadingSchema }),
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: 'Read the medicines on this prescription.' },
          { type: 'file', mediaType: file.type, data: fileBytes },
        ],
      },
    ],
  })

  return output.medicines.map((medicine) => ({
    id: crypto.randomUUID(),
    ...medicine,
    ocrConfidence: null,
    confidenceLevel: null,
    sourceLineImage: null,
    verificationStatus,
  }))
}
