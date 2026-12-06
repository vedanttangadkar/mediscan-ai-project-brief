export const PRESCRIPTION_MIME_TYPES = ['image/jpeg', 'image/png', 'application/pdf'] as const

export const MAX_PRESCRIPTION_FILE_BYTES = 10 * 1024 * 1024

export const PRESCRIPTION_FILE_ACCEPT = PRESCRIPTION_MIME_TYPES.join(',')

export function getPrescriptionFileError(file: { type: string; size: number }) {
  if (!(PRESCRIPTION_MIME_TYPES as readonly string[]).includes(file.type)) {
    return 'Upload a JPG, PNG, or PDF file.'
  }
  if (file.size === 0) {
    return 'The selected file is empty.'
  }
  if (file.size > MAX_PRESCRIPTION_FILE_BYTES) {
    return 'Files must be 10 MB or smaller.'
  }
  return null
}
