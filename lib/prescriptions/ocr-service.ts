import { generateText, Output } from 'ai'
import { z } from 'zod'
import {
  PRESCRIPTION_FIELDS,
  type ExtractedMedicine,
  type PrescriptionScanResult,
} from '@/lib/prescriptions/types'

// Vercel AI Gateway model ID. Gateway auth is supplied by the runtime, so no provider key is read here.
const PRESCRIPTION_READING_MODEL = 'google/gemini-3.6-flash'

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

  const verificationStatus = options.requestVerification ? 'requested' : 'not_requested'

  const medicines: ExtractedMedicine[] = output.medicines.map((medicine) => ({
    id: crypto.randomUUID(),
    ...medicine,
    ocrConfidence: null,
    verificationStatus,
  }))

  return { medicines }
}
