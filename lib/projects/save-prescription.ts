'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

export type MedicineToSave = {
  medicineName: string | null
  activeIngredient: string | null
  strength: string | null
  dosageAsWritten: string | null
  frequencyAsWritten: string | null
  duration: string | null
  doctorInstructions: string | null
}

export type SavePrescriptionInput = {
  projectId: string
  sourceFileName: string
  medicines: MedicineToSave[]
}

export type SavePrescriptionResult =
  | { status: 'saved'; prescriptionId: string }
  | { status: 'error'; message: string }

function optionalText(maxLength: number) {
  return z
    .string()
    .trim()
    .max(maxLength)
    .nullable()
    .transform((value) => (value ? value : null))
}

const medicineSchema = z.object({
  medicineName: optionalText(200),
  activeIngredient: optionalText(200),
  strength: optionalText(100),
  dosageAsWritten: optionalText(200),
  frequencyAsWritten: optionalText(200),
  duration: optionalText(200),
  doctorInstructions: optionalText(1000),
})

const savePrescriptionSchema = z.object({
  projectId: z.string().uuid(),
  sourceFileName: z.string().trim().min(1).max(255),
  medicines: z.array(medicineSchema).min(1).max(100),
})

export async function savePrescription(input: SavePrescriptionInput): Promise<SavePrescriptionResult> {
  const parsed = savePrescriptionSchema.safeParse(input)
  if (!parsed.success) {
    return { status: 'error', message: 'Check the medicine details and try again.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { status: 'error', message: 'Sign in again to save this prescription.' }
  }

  const { projectId, sourceFileName, medicines } = parsed.data
  const { data: prescription, error: prescriptionError } = await supabase
    .from('prescriptions')
    .insert({ user_id: user.id, project_id: projectId, source_file_name: sourceFileName })
    .select('id')
    .single()

  if (prescriptionError || !prescription) {
    return {
      status: 'error',
      message: 'We could not save to that project. Choose another project and try again.',
    }
  }

  const { error: medicinesError } = await supabase.from('prescription_medicines').insert(
    medicines.map((medicine, position) => ({
      user_id: user.id,
      prescription_id: prescription.id,
      position,
      medicine_name: medicine.medicineName,
      active_ingredient: medicine.activeIngredient,
      strength: medicine.strength,
      dosage_as_written: medicine.dosageAsWritten,
      frequency_as_written: medicine.frequencyAsWritten,
      duration: medicine.duration,
      doctor_instructions: medicine.doctorInstructions,
    })),
  )

  if (medicinesError) {
    await supabase.from('prescriptions').delete().eq('id', prescription.id)
    return { status: 'error', message: 'We could not save this prescription. Try again.' }
  }

  revalidatePath('/projects')
  revalidatePath(`/projects/${projectId}`)
  return { status: 'saved', prescriptionId: prescription.id }
}
