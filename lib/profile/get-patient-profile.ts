import { createClient } from '@/lib/supabase/server'

export type PatientProfile = {
  full_name: string
  date_of_birth: string | null
  phone: string | null
}

export async function getPatientProfile(userId: string): Promise<PatientProfile | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('patient_profiles')
    .select('full_name, date_of_birth, phone')
    .eq('id', userId)
    .maybeSingle()

  if (error) {
    throw new Error('Could not load the patient profile.')
  }

  return data
}
