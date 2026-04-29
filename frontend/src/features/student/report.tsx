import { FileText, Info, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Alert } from '@/components/ui/alert'

const mockInternship = {
  course: 'BBM325',
  company: 'Tech Company A.Ş.',
  startDate: '15/01/2025',
  endDate: '15/06/2025',
  workingDays: 90,
  completedDays: 45,
}

export function Report() {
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
                  <CardTitle className='text-base'>Report Details</CardTitle>
                  <CardDescription>
                    Upload your internship report for {mockInternship.course}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className='space-y-4'>
              <Alert variant='default' className='bg-muted/50'>
                <Info className='h-4 w-4' />
                <div className='text-sm'>
                  <strong>Note:</strong> This is a placeholder for the report submission
                  form. The full upload flow will be implemented next.
                </div>
              </Alert>

              <div className='rounded-lg border-2 border-dashed border-muted-foreground/25 p-8 text-center'>
                <Upload className='mx-auto h-8 w-8 text-muted-foreground' />
                <div className='mt-4 text-sm font-medium'>
                  Drop your report here or click to browse
                </div>
                <div className='mt-1 text-xs text-muted-foreground'>
                  PDF, DOC, DOCX up to 10MB
                </div>
                <Button variant='outline' className='mt-4'>
                  Upload File
                </Button>
              </div>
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
                <div className='text-2xl font-bold text-amber-600'>15</div>
                <div className='text-sm text-muted-foreground'>days remaining</div>
                <div className='mt-2 text-xs text-amber-700 dark:text-amber-400'>
                  Due: 15/05/2025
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
                  {mockInternship.company}
                </div>
              </div>
              <div>
                <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Period
                </div>
                <div className='text-sm font-medium'>
                  {mockInternship.startDate} – {mockInternship.endDate}
                </div>
              </div>
              <div>
                <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Days Completed
                </div>
                <div className='text-sm font-medium'>
                  {mockInternship.completedDays} / {mockInternship.workingDays}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}