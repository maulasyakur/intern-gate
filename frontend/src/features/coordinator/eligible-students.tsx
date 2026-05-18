import { useState } from 'react'
import { FileSpreadsheet, Eye, Trash2, Upload } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { $api } from '@/lib/api'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FileUpload } from '@/components/file-upload'
import { SimpleTable } from '@/components/simple-table'
import { StatCard } from '@/components/stat-card'

type CourseType = 'BBM325' | 'BBM425'

type ImportSummary = {
  id: number
  label: string
  courseType: CourseType
  active: boolean
  matchedCount: number
  unmatchedCount: number
  importedAt: string
  importedByEmail: string
}

type PendingRegistrationRow = {
  rowNumber: number
  studentNumber: string
  email: string
  reason: string
}

type ImportResult = {
  importId: number
  label: string
  courseType: CourseType
  totalRows: number
  rosterEntries: number
  studentsUpdated: number
  pendingRegistrationCount: number
  advisorsCreated: number
  pendingRegistrationRows: PendingRegistrationRow[]
}

export function CoordinatorEligibleStudents() {
  const queryClient = useQueryClient()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedCourse, setSelectedCourse] = useState<CourseType | ''>('')
  const [labelInput, setLabelInput] = useState('2025-2026 Fall')
  const [lastResult, setLastResult] = useState<ImportResult | null>(null)

  const { data: lists = [], isLoading } = useQuery({
    queryKey: ['bilsis-imports'],
    queryFn: async () => {
      const { data } = await $api.GET('/api/v1/coordinator/bilsis/imports')
      return (data as ImportSummary[]) ?? []
    },
  })

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!selectedFile || !selectedCourse) throw new Error('missing input')
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('label', labelInput || '2025-2026 Fall')
      formData.append('courseType', selectedCourse)
      const { data, error } = await $api.POST(
        '/api/v1/coordinator/bilsis/imports',
        {
          params: {
            query: {
              label: labelInput || '2025-2026 Fall',
              courseType: selectedCourse,
            },
          },
          body: formData as unknown as { file: string },
        }
      )
      if (error) throw error
      return data as ImportResult
    },
    onSuccess: (result) => {
      setLastResult(result)
      setSelectedFile(null)
      setSelectedCourse('')
      toast.success(
        `Imported ${result.rosterEntries} roster ${result.rosterEntries === 1 ? 'entry' : 'entries'}` +
          ` — ${result.studentsUpdated} updated, ${result.pendingRegistrationCount} pending signup` +
          (result.advisorsCreated > 0
            ? ` (${result.advisorsCreated} advisor${result.advisorsCreated === 1 ? '' : 's'} created)`
            : '')
      )
      queryClient.invalidateQueries({ queryKey: ['bilsis-imports'] })
    },
    onError: (err: unknown) => {
      const msg = (err as { message?: string })?.message || 'Upload failed'
      toast.error(msg)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await $api.DELETE(
        '/api/v1/coordinator/bilsis/imports/{id}',
        { params: { path: { id } } }
      )
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Import deleted')
      queryClient.invalidateQueries({ queryKey: ['bilsis-imports'] })
    },
    onError: () => toast.error('Failed to delete import'),
  })

  const handleUpload = () => {
    if (!selectedFile) {
      toast.error('Please select a file to upload')
      return
    }
    if (!selectedCourse) {
      toast.error('Please select a course')
      return
    }
    uploadMutation.mutate()
  }

  const totalStudents = lists.reduce(
    (sum, l) => sum + (l.matchedCount ?? 0),
    0
  )
  const activeLists = lists.filter((l) => l.active).length

  return (
    <>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <p className='text-sm text-muted-foreground'>Coordinator Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>
            Eligible Student Lists
          </h1>
        </div>
      </div>

      <div className='mb-4 grid gap-4 sm:grid-cols-3'>
        <StatCard
          label='Total Imports'
          value={lists.length}
          sub='All uploaded lists'
          icon={FileSpreadsheet}
          color='blue'
        />
        <StatCard
          label='Matched Students'
          value={totalStudents}
          sub='Across all imports'
          icon={FileSpreadsheet}
          color='green'
        />
        <StatCard
          label='Active Lists'
          value={activeLists}
          sub='Currently in use'
          icon={FileSpreadsheet}
          color='purple'
        />
      </div>

      <Card className='mb-4'>
        <CardHeader>
          <CardTitle>Upload BİLSİS Export</CardTitle>
          <CardDescription>
            Upload an Excel (.xlsx) or CSV file exported from BİLSİS for BBM325
            or BBM425. Matched students will be marked eligible.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <FileUpload
              accept='.xlsx,.csv'
              value={selectedFile}
              onChange={(file) => setSelectedFile(file)}
              maxSizeLabel='Max 10 MB'
            />
            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='space-y-2'>
                <Label htmlFor='course'>Course</Label>
                <Select
                  value={selectedCourse}
                  onValueChange={(v) => setSelectedCourse(v as CourseType)}
                >
                  <SelectTrigger id='course'>
                    <SelectValue placeholder='Select course' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='BBM325'>BBM325</SelectItem>
                    <SelectItem value='BBM425'>BBM425</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='label'>Semester Label</Label>
                <Input
                  id='label'
                  value={labelInput}
                  onChange={(e) => setLabelInput(e.target.value)}
                  placeholder='e.g. 2025-2026 Fall'
                />
              </div>
            </div>
            <Button
              onClick={handleUpload}
              disabled={uploadMutation.isPending}
              className='w-full sm:w-auto'
            >
              <Upload className='mr-2 h-4 w-4' />
              {uploadMutation.isPending ? 'Uploading…' : 'Upload List'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Imported Lists</CardTitle>
          <CardDescription>
            Previously uploaded eligible student lists
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SimpleTable
            data={lists}
            rowKey='id'
            columns={[
              {
                header: 'Semester',
                cell: (l: ImportSummary) => (
                  <span className='font-medium'>{l.label}</span>
                ),
              },
              {
                header: 'Course',
                className: 'text-muted-foreground',
                cell: (l: ImportSummary) => (
                  <Badge variant='outline'>{l.courseType}</Badge>
                ),
              },
              {
                header: 'Students updated',
                className: 'text-muted-foreground',
                cell: (l: ImportSummary) => l.matchedCount,
              },
              {
                header: 'Pending signup',
                className: 'text-muted-foreground',
                cell: (l: ImportSummary) => l.unmatchedCount,
              },
              {
                header: 'Uploaded',
                className: 'text-muted-foreground',
                cell: (l: ImportSummary) =>
                  format(new Date(l.importedAt), 'yyyy-MM-dd HH:mm'),
              },
              {
                header: 'Status',
                cell: (l: ImportSummary) => (
                  <Badge variant={l.active ? 'default' : 'secondary'}>
                    {l.active ? 'Active' : 'Inactive'}
                  </Badge>
                ),
              },
              {
                header: '',
                cell: (l: ImportSummary) => (
                  <div className='flex gap-1'>
                    <Button
                      size='icon'
                      variant='ghost'
                      onClick={(e) => {
                        e.stopPropagation()
                        toast.info(
                          `${l.label} · ${l.courseType} · ${l.matchedCount} matched / ${l.unmatchedCount} unmatched`
                        )
                      }}
                    >
                      <Eye className='h-4 w-4' />
                    </Button>
                    <Button
                      size='icon'
                      variant='ghost'
                      disabled={deleteMutation.isPending}
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteMutation.mutate(l.id)
                      }}
                    >
                      <Trash2 className='h-4 w-4' />
                    </Button>
                  </div>
                ),
              },
            ]}
            emptyMessage={
              isLoading ? 'Loading…' : 'No eligible lists uploaded yet'
            }
          />
        </CardContent>
      </Card>

      <Dialog
        open={lastResult !== null}
        onOpenChange={(open) => {
          if (!open) setLastResult(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import Result</DialogTitle>
            <DialogDescription>
              {lastResult
                ? `${lastResult.label} · ${lastResult.courseType}`
                : ''}
            </DialogDescription>
          </DialogHeader>
          {lastResult && (
            <div className='space-y-2 text-sm'>
              <p>Total rows: {lastResult.totalRows}</p>
              <p>Roster entries written: {lastResult.rosterEntries}</p>
              <p>Existing students updated: {lastResult.studentsUpdated}</p>
              <p>
                Pending student self-registration:{' '}
                {lastResult.pendingRegistrationCount}
              </p>
              <p>Advisors created: {lastResult.advisorsCreated}</p>
              {lastResult.pendingRegistrationRows.length > 0 && (
                <div>
                  <p className='font-medium mt-3'>Awaiting self-registration:</p>
                  <ul className='mt-1 space-y-1 text-muted-foreground'>
                    {lastResult.pendingRegistrationRows.map((r) => (
                      <li key={r.rowNumber}>
                        Row {r.rowNumber}: {r.studentNumber || '(no number)'} /{' '}
                        {r.email || '(no email)'} — {r.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
