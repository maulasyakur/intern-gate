import { Link, useSearch } from '@tanstack/react-router'
import { CheckCircle2, LayoutDashboard } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'

const nextSteps = [
  {
    step: 1,
    text: 'The internship coordinator reviews your application and verifies company eligibility.',
  },
  {
    step: 2,
    text: "If approved, a tokenized link and one-time code are sent to your supervisor's email for confirmation.",
  },
  {
    step: 3,
    text: 'Once your supervisor confirms, your internship status becomes Active and you can begin.',
  },
]

function getStatusBadge(status: string) {
  const statusConfig: Record<string, { label: string; className: string }> = {
    PENDING: { label: 'Pending', className: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300' },
    APPROVED: { label: 'Approved', className: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
    REJECTED: { label: 'Rejected', className: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' },
    REVISION_REQUIRED: { label: 'Revision Required', className: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300' },
    AWAITING_SUPERVISOR: { label: 'Awaiting Supervisor', className: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },
    ACTIVE: { label: 'Active', className: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
    SUPERVISOR_REJECTED: { label: 'Supervisor Rejected', className: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' },
    REPORT_SUBMITTED: { label: 'Report Submitted', className: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' },
  }
  const config = statusConfig[status || 'PENDING']
  return (
    <Badge variant='secondary' className={`gap-1 ${config.className}`}>
      <span className='h-1.5 w-1.5 rounded-full bg-current' />
      {config.label}
    </Badge>
  )
}

export default function ApplicationSuccess() {
  const { registrationId, course, companyName, status, submittedAt } = useSearch({ from: '/_authenticated/student/register/success' })

  if (!registrationId) {
    return (
      <>
        <div className='mb-4 flex items-center justify-between space-y-2'>
          <div>
            <p className='text-sm text-muted-foreground'>Student Portal</p>
            <h1 className='text-2xl font-bold tracking-tight'>
              Application Submitted
            </h1>
          </div>
        </div>
        <div className='mx-auto max-w-lg text-center'>
          <p className='text-muted-foreground'>
            No application data found. Please submit an application first.
          </p>
          <Button asChild className='mt-4'>
            <Link to='/student/register'>Go to Application Form</Link>
          </Button>
        </div>
      </>
    )
  }

  const submittedDate = submittedAt ? new Date(submittedAt) : new Date()

  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Student Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>
            Application Submitted
          </h1>
        </div>
      </div>

      <div className='mx-auto max-w-lg'>
        <Card className='overflow-hidden'>
          <div className='h-1 bg-green-600' />
          <CardContent className='pt-8'>
            <div className='flex flex-col items-center'>
              <div className='flex h-14 w-14 items-center justify-center rounded-full bg-green-100 dark:bg-green-950'>
                <CheckCircle2 className='h-7 w-7 text-green-600' />
              </div>

              <h2 className='mt-6 text-2xl font-bold'>Application Submitted</h2>
              <p className='mt-2 text-center text-sm text-muted-foreground'>
                Your internship application has been received and is now pending
                coordinator review. You will be notified by email when the
                coordinator makes a decision.
              </p>

              <div className='mt-6 grid w-full grid-cols-2 gap-3'>
                <div className='rounded-lg bg-muted p-3'>
                  <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                    Status
                  </div>
                  <div className='mt-1'>
                    {getStatusBadge(status || 'PENDING')}
                  </div>
                </div>
                <div className='rounded-lg bg-muted p-3'>
                  <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                    Submitted
                  </div>
                  <div className='mt-1 text-sm font-medium'>
                    {format(submittedDate, 'dd MMM yyyy, HH:mm')}
                  </div>
                </div>
                <div className='rounded-lg bg-muted p-3'>
                  <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                    Company
                  </div>
                  <div className='mt-1 text-sm font-medium'>
                    {companyName || 'N/A'}
                  </div>
                </div>
                <div className='rounded-lg bg-muted p-3'>
                  <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                    Course
                  </div>
                  <div className='mt-1 text-sm font-medium'>
                    {course}
                  </div>
                </div>
              </div>

              <Card className='mt-6 w-full border-purple-200 bg-purple-50 dark:border-purple-800 dark:bg-purple-950/30'>
                <CardHeader className='pb-2'>
                  <CardTitle className='text-sm font-bold'>
                    What happens next?
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-3'>
                  {nextSteps.map((item) => (
                    <div key={item.step} className='flex items-start gap-3'>
                      <div className='flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white'>
                        {item.step}
                      </div>
                      <p className='text-sm text-muted-foreground'>
                        {item.text}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Button asChild className='mt-6 w-full'>
                <Link to='/student'>
                  <LayoutDashboard className='mr-2 h-4 w-4' />
                  Go to Dashboard
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
