import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { FileText, AlertCircle, CheckCircle } from 'lucide-react'
import { toast } from 'sonner'
import { FileUpload } from '@/components/file-upload'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Alert } from '@/components/ui/alert'
import {
  getActiveRegistration,
  uploadReport,
} from '@/features/report-api'

function formatDate(dateStr: string) {
  try {
    return format(new Date(dateStr), 'dd/MM/yyyy')
  } catch {
    return dateStr
  }
}

export function Report() {
  const queryClient = useQueryClient()

  const { data: registration, isLoading } = useQuery({
    queryKey: ['active-registration'],
    queryFn: getActiveRegistration,
  })

  const uploadMutation = useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) =>
      uploadReport(id, file),
    onSuccess: (result) => {
      if (result.success) {
        toast.success('Report uploaded successfully!')
        queryClient.invalidateQueries({ queryKey: ['active-registration'] })
      } else {
        toast.error(result.error ?? 'Failed to upload report')
      }
    },
    onError: () => {
      toast.error('Failed to upload report')
    },
  })

  const handleUpload = (file: File) => {
    if (!registration) return
    uploadMutation.mutate({ id: registration.id, file })
  }

  if (isLoading) {
    return (
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Student Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>
            Submit Internship Report
          </h1>
        </div>
      </div>
    )
  }

  if (uploadMutation.isSuccess) {
    return (
      <>
        <div className='mb-4 flex items-center justify-between space-y-2'>
          <div>
            <p className='text-sm text-muted-foreground'>Student Portal</p>
            <h1 className='text-2xl font-bold tracking-tight'>
              Submit Internship Report
            </h1>
          </div>
        </div>

        <Card>
          <CardContent className='pt-6'>
            <div className='flex flex-col items-center justify-center py-8 text-center'>
              <div className='flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-950'>
                <CheckCircle className='h-8 w-8 text-green-600' />
              </div>
              <h2 className='mt-4 text-xl font-semibold'>
                Report Submitted Successfully!
              </h2>
              <p className='mt-2 text-sm text-muted-foreground'>
                Your internship report has been uploaded. The coordinator will
                review it shortly. You will receive an email once the evaluation is
                ready.
              </p>
            </div>
          </CardContent>
        </Card>
      </>
    )
  }

  if (!registration) {
    return (
      <>
        <div className='mb-4 flex items-center justify-between space-y-2'>
          <div>
            <p className='text-sm text-muted-foreground'>Student Portal</p>
            <h1 className='text-2xl font-bold tracking-tight'>
              Submit Internship Report
            </h1>
          </div>
        </div>

        <Card>
          <CardContent className='pt-6'>
            <Alert variant='default' className='bg-muted/50'>
              <AlertCircle className='h-4 w-4' />
              <div className='text-sm'>
                You don't have an active internship to submit a report for.
                Please complete your internship registration and receive
                supervisor confirmation first.
              </div>
            </Alert>
          </CardContent>
        </Card>
      </>
    )
  }

  const handleFileChange = (file: File | null) => {
    if (file) handleUpload(file)
  }

  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Student Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>
            Submit Internship Report
          </h1>
        </div>
      </div>

      <div className='grid gap-4 lg:grid-cols-3'>
        <div className='lg:col-span-2 space-y-4'>
          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                  <FileText className='h-4 w-4 text-purple-600' />
                </div>
                <div>
                  <CardTitle className='text-base'>Upload Report</CardTitle>
                  <CardDescription>
                    Upload your internship report for{' '}
                    {registration.internshipType ?? 'BBM325'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className='space-y-4'>
              <FileUpload
                accept='application/pdf'
                maxSizeLabel='Max 10 MB'
                onChange={handleFileChange}
                disabled={uploadMutation.isPending}
              />

              {uploadMutation.isPending && (
                <div className='text-sm text-muted-foreground'>
                  Uploading...
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className='space-y-4'>
          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950'>
                  <FileText className='h-4 w-4 text-amber-600' />
                </div>
                <div>
                  <CardTitle className='text-base'>Deadline</CardTitle>
                  <CardDescription>Time remaining</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className='rounded-lg bg-amber-50 p-4 dark:bg-amber-950/30'>
                <div className='text-2xl font-bold text-amber-600'>—</div>
                <div className='text-sm text-muted-foreground'>
                  Check course syllabus
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                  <FileText className='h-4 w-4 text-purple-600' />
                </div>
                <div>
                  <CardTitle className='text-base'>Internship Info</CardTitle>
                  <CardDescription>Current placement</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div>
                <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Company
                </div>
                <div className='text-sm font-medium'>
                  {registration.companyName}
                </div>
              </div>
              <div>
                <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Period
                </div>
                <div className='text-sm font-medium'>
                  {formatDate(registration.startDate)} –{' '}
                  {formatDate(registration.endDate)}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}