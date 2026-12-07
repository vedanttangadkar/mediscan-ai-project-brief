import type { ProjectStatus } from '@/lib/projects/types'
import { createClient } from '@/lib/supabase/server'

export type SavedMedicine = {
  id: string
  medicineName: string | null
  activeIngredient: string | null
  strength: string | null
  dosageAsWritten: string | null
  frequencyAsWritten: string | null
  duration: string | null
  doctorInstructions: string | null
}

export type SavedPrescription = {
  id: string
  sourceFileName: string
  createdAt: string
  medicines: SavedMedicine[]
}

export type ProjectDetail = {
  id: string
  name: string
  description: string | null
  status: ProjectStatus
  createdAt: string
  prescriptions: SavedPrescription[]
}

type MedicineRow = {
  id: string
  position: number
  medicine_name: string | null
  active_ingredient: string | null
  strength: string | null
  dosage_as_written: string | null
  frequency_as_written: string | null
  duration: string | null
  doctor_instructions: string | null
}

type PrescriptionRow = {
  id: string
  source_file_name: string
  created_at: string
  prescription_medicines: MedicineRow[]
}

type ProjectDetailRow = {
  id: string
  name: string
  description: string | null
  status: ProjectStatus
  created_at: string
  prescriptions: PrescriptionRow[]
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function toSavedMedicine(row: MedicineRow): SavedMedicine {
  return {
    id: row.id,
    medicineName: row.medicine_name,
    activeIngredient: row.active_ingredient,
    strength: row.strength,
    dosageAsWritten: row.dosage_as_written,
    frequencyAsWritten: row.frequency_as_written,
    duration: row.duration,
    doctorInstructions: row.doctor_instructions,
  }
}

export async function getProjectDetail(projectId: string): Promise<ProjectDetail | null> {
  if (!UUID_PATTERN.test(projectId)) {
    return null
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('projects')
    .select(
      'id, name, description, status, created_at, prescriptions(id, source_file_name, created_at, prescription_medicines(id, position, medicine_name, active_ingredient, strength, dosage_as_written, frequency_as_written, duration, doctor_instructions))',
    )
    .eq('id', projectId)
    .maybeSingle()

  if (error) {
    throw new Error('Could not load this project.')
  }

  if (!data) {
    return null
  }

  const row = data as ProjectDetailRow

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    prescriptions: row.prescriptions
      .map((prescription) => ({
        id: prescription.id,
        sourceFileName: prescription.source_file_name,
        createdAt: prescription.created_at,
        medicines: [...prescription.prescription_medicines]
          .sort((a, b) => a.position - b.position)
          .map(toSavedMedicine),
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  }
}
