import { extractPrescription } from '@/lib/prescriptions/ocr-service'
import { getPrescriptionFileError } from '@/lib/prescriptions/validation'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ message: 'Sign in to scan a prescription.' }, { status: 401 })
  }

  const formData = await request.formData()
  const file = formData.get('file')

  if (!(file instanceof File)) {
    return NextResponse.json({ message: 'Choose a prescription file to scan.' }, { status: 400 })
  }

  const fileError = getPrescriptionFileError(file)
  if (fileError) {
    return NextResponse.json({ message: fileError }, { status: 400 })
  }

  try {
    const result = await extractPrescription(file, {
      requestVerification: formData.get('requestVerification') === 'true',
    })
    return NextResponse.json(result)
  } catch {
    return NextResponse.json(
      { message: 'We could not read this prescription. Try a clearer photo.' },
      { status: 500 },
    )
  }
}
