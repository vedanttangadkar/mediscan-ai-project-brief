'use client'

import { AlertTriangle, Camera, FileSearch, FileText, Loader2, Upload } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { EmptyState } from '@/components/common/empty-state'
import { MedicineReviewList, type ProjectOption } from '@/components/scanner/medicine-review-list'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  getPrescriptionFileError,
  PRESCRIPTION_FILE_ACCEPT,
} from '@/lib/prescriptions/validation'
import type { ExtractedMedicine, PrescriptionScanResult } from '@/lib/prescriptions/types'

type ScanStatus = 'idle' | 'processing' | 'ready' | 'error'

function formatFileSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function PrescriptionScanner({ projects }: { projects: ProjectOption[] }) {
  const uploadInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [requestVerification, setRequestVerification] = useState(false)
  const [status, setStatus] = useState<ScanStatus>('idle')
  const [message, setMessage] = useState<string | null>(null)
  const [medicines, setMedicines] = useState<ExtractedMedicine[]>([])
  const [scannedFileName, setScannedFileName] = useState('')

  const previewUrl = useMemo(
    () => (file?.type.startsWith('image/') ? URL.createObjectURL(file) : null),
    [file],
  )

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]
    event.target.value = ''
    if (!selected) return

    setMedicines([])
    const fileError = getPrescriptionFileError(selected)
    if (fileError) {
      setFile(null)
      setStatus('error')
      setMessage(fileError)
      return
    }

    setFile(selected)
    setStatus('idle')
    setMessage(null)
  }

  async function handleProcess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file) return

    setStatus('processing')
    setMessage(null)
    setMedicines([])
    setScannedFileName(file.name)

    const body = new FormData()
    body.append('file', file)
    body.append('requestVerification', String(requestVerification))

    try {
      const response = await fetch('/api/prescriptions/ocr', { method: 'POST', body })
      const payload = (await response.json()) as PrescriptionScanResult & { message?: string }

      if (!response.ok) {
        setStatus('error')
        setMessage(payload.message ?? 'We could not read this prescription. Try again.')
        return
      }

      setMedicines(payload.medicines)
      setStatus('ready')
    } catch {
      setStatus('error')
      setMessage('Check your connection and try again.')
    }
  }

  const isProcessing = status === 'processing'

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <Card className="rounded-2xl shadow-none">
        <CardHeader>
          <CardTitle className="text-lg">Upload a prescription</CardTitle>
          <CardDescription>JPG, PNG, or PDF up to 10 MB. Use good light and keep the whole page in frame.</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleProcess} className="flex flex-col gap-5" noValidate>
            <input
              ref={uploadInputRef}
              type="file"
              accept={PRESCRIPTION_FILE_ACCEPT}
              onChange={handleFileChange}
              className="hidden"
              aria-label="Choose a prescription file"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Take a photo of the prescription"
            />

            <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-muted p-4">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- local blob preview, not optimizable
                <img
                  src={previewUrl}
                  alt="Preview of the selected prescription"
                  className="max-h-80 w-full rounded-lg object-contain"
                />
              ) : file ? (
                <div className="flex flex-col items-center gap-2 text-center">
                  <FileText className="size-10 text-primary" aria-hidden="true" />
                  <p className="max-w-full truncate font-medium text-foreground">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{formatFileSize(file.size)} PDF</p>
                </div>
              ) : (
                <p className="max-w-xs text-center text-sm text-muted-foreground">
                  No prescription selected yet. Choose a file or take a photo to begin.
                </p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="h-11"
                onClick={() => uploadInputRef.current?.click()}
                disabled={isProcessing}
              >
                <Upload aria-hidden="true" />
                Choose file
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="h-11"
                onClick={() => cameraInputRef.current?.click()}
                disabled={isProcessing}
              >
                <Camera aria-hidden="true" />
                Take photo
              </Button>
            </div>

            <label className="flex items-start gap-3 rounded-lg border border-border p-4 text-sm text-foreground">
              <input
                type="checkbox"
                name="requestVerification"
                checked={requestVerification}
                onChange={(event) => setRequestVerification(event.target.checked)}
                className="mt-0.5 size-4 accent-primary"
              />
              <span className="flex flex-col gap-1">
                <span className="font-medium">Request professional verification</span>
                <span className="text-muted-foreground">
                  A pharmacist or clinician reviews the reading before you rely on it.
                </span>
              </span>
            </label>

            {message ? (
              <Alert variant="destructive" role="alert">
                <AlertTriangle aria-hidden="true" />
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            ) : null}

            <Button type="submit" size="lg" className="h-11 w-full" disabled={!file || isProcessing}>
              {isProcessing ? <Loader2 className="animate-spin" aria-hidden="true" /> : <FileSearch aria-hidden="true" />}
              {isProcessing ? 'Reading prescription...' : 'Read prescription'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <section aria-labelledby="results-heading" aria-live="polite" className="flex flex-col gap-4">
        <h2 id="results-heading" className="text-lg font-semibold text-foreground">
          Extracted medicines
        </h2>

        {status === 'ready' && medicines.length > 0 ? (
          <MedicineReviewList
            key={medicines.map((medicine) => medicine.id).join('|')}
            medicines={medicines}
            projects={projects}
            sourceFileName={scannedFileName}
          />
        ) : (
          <EmptyState
            icon={FileSearch}
            title="No results yet"
            description="Medicine names, dosages, and instructions appear here after the prescription is read. Always confirm them with your pharmacist."
          />
        )}
      </section>
    </div>
  )
}
