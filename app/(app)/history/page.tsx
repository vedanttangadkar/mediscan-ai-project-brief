import { ClipboardList } from 'lucide-react'
import type { Metadata } from 'next'
import { EmptyState } from '@/components/common/empty-state'
import { PageHeader } from '@/components/common/page-header'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export const metadata: Metadata = {
  title: 'Medical history',
}

export default function HistoryPage() {
  return (
    <>
      <PageHeader
        title="Medical history"
        description="Saved prescriptions and records, newest first. Search by medicine name or doctor."
      />

      <form className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]" role="search">
        <div className="flex flex-col gap-2">
          <Label htmlFor="history-search">Search records</Label>
          <Input id="history-search" type="search" placeholder="Medicine or doctor name" className="h-11" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="history-type">Record type</Label>
          <select
            id="history-type"
            defaultValue="all"
            className="h-11 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-xs focus-visible:outline-2 focus-visible:outline-ring"
          >
            <option value="all">All records</option>
            <option value="prescription">Prescriptions</option>
            <option value="medicine">Medicines</option>
          </select>
        </div>
      </form>

      <EmptyState
        icon={ClipboardList}
        title="Your history is empty"
        description="Prescriptions you save will be listed here, so you can look back at past medicines."
      />
    </>
  )
}
