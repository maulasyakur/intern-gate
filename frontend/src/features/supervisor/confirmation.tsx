import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'

const mockData = {
  student: {
    name: 'A*** Y***',
    studentId: 'b21000001',
    department: 'Computer Engineering',
    email: 'b21000001@hu.edu.tr',
    company: 'EvilCorp Inc',
    position: 'Software Developer Intern',
    course: 'BBM325',
    startDate: '01 June 2026',
    endDate: '31 July 2026',
    duration: '60 days (42 working days)',
  },
}

export function SupervisorConfirmation() {
  const [decision, setDecision] = useState<'accept' | 'reject' | null>(null)
  const [comment, setComment] = useState('')

  return (
    <div className='min-h-screen bg-background'>
      <div className='border-b'>
        <div className='container flex h-14 items-center justify-between px-4'>
          <div className='flex items-center gap-2'>
            <div className='flex h-8 w-8 items-center justify-center rounded-md bg-primary'>
              <svg
                className='h-4 w-4 text-primary-foreground'
                viewBox='0 0 18 18'
                fill='none'
              >
                <rect
                  x='1'
                  y='1'
                  width='7'
                  height='7'
                  rx='1.5'
                  fill='currentColor'
                />
                <rect
                  x='10'
                  y='1'
                  width='7'
                  height='7'
                  rx='1.5'
                  fill='currentColor'
                  opacity='0.6'
                />
                <rect
                  x='1'
                  y='10'
                  width='7'
                  height='7'
                  rx='1.5'
                  fill='currentColor'
                  opacity='0.6'
                />
                <rect
                  x='10'
                  y='10'
                  width='7'
                  height='7'
                  rx='1.5'
                  fill='currentColor'
                />
              </svg>
            </div>
            <span className='text-lg font-bold'>InternGate</span>
            <span className='text-sm text-muted-foreground'>
              Supervisor Portal
            </span>
          </div>
          <div className='flex items-center gap-4 text-sm text-muted-foreground'>
            <span className='cursor-pointer hover:text-foreground'>Help</span>
            <span className='cursor-pointer hover:text-foreground'>Contact</span>
            <span className='cursor-pointer hover:text-foreground'>
              Hacettepe.edu.tr
            </span>
          </div>
        </div>
      </div>

      <div className='container py-8'>
        <div className='mb-4 text-sm text-muted-foreground'>
          Supervisor Portal › Review Internship Application
        </div>

        <div className='grid gap-6 lg:grid-cols-7'>
          <div className='space-y-6 lg:col-span-4'>
            <Card>
              <CardHeader>
                <CardTitle>Student Information</CardTitle>
                <CardDescription>
                  Details of the internship application
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='flex items-center gap-4'>
                  <div className='flex h-14 w-14 items-center justify-center rounded-full bg-purple-100 text-xl font-bold text-purple-600 dark:bg-purple-950'>
                    {mockData.student.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <div className='text-lg font-semibold'>
                      {mockData.student.name}
                    </div>
                    <div className='text-sm text-muted-foreground'>
                      {mockData.student.studentId} ·{' '}
                      {mockData.student.department}
                    </div>
                  </div>
                </div>

                <div className='grid grid-cols-2 gap-4 rounded-lg bg-muted p-4'>
                  <div>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Company
                    </div>
                    <div className='text-sm font-medium'>
                      {mockData.student.company}
                    </div>
                  </div>
                  <div>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Position
                    </div>
                    <div className='text-sm font-medium'>
                      {mockData.student.position}
                    </div>
                  </div>
                  <div>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Course
                    </div>
                    <div className='text-sm font-medium'>
                      {mockData.student.course}
                    </div>
                  </div>
                  <div>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Duration
                    </div>
                    <div className='text-sm font-medium'>
                      {mockData.student.duration}
                    </div>
                  </div>
                </div>

                <div>
                  <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2'>
                    Internship Dates
                  </div>
                  <div className='flex gap-4'>
                    <div className='flex-1 rounded-lg border p-3'>
                      <div className='text-xs text-muted-foreground'>Start Date</div>
                      <div className='text-sm font-medium'>
                        {mockData.student.startDate}
                      </div>
                    </div>
                    <div className='flex-1 rounded-lg border p-3'>
                      <div className='text-xs text-muted-foreground'>End Date</div>
                      <div className='text-sm font-medium'>
                        {mockData.student.endDate}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className='space-y-6 lg:col-span-3'>
            <Card>
              <CardHeader>
                <CardTitle>Your Decision</CardTitle>
                <CardDescription>
                  Accept or reject the internship supervision commitment
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950'>
                  <div className='text-sm font-medium text-red-700 dark:text-red-300'>
                    Important Notice
                  </div>
                  <div className='mt-1 text-xs text-red-600 dark:text-red-400'>
                    If you reject this request, you must provide a reason. The coordinator
                    will be notified of your decision.
                  </div>
                </div>

                <div className='space-y-3'>
                  <div className='text-sm font-medium'>
                    Please select your decision
                  </div>
                  <Button
                    className={`w-full justify-center gap-2 ${
                      decision === 'accept' ? '' : 'bg-green-600 hover:bg-green-700'
                    }`}
                    onClick={() => setDecision('accept')}
                  >
                    <Check className='h-4 w-4' />
                    Accept Supervision
                  </Button>
                  <Button
                    variant='outline'
                    className={`w-full justify-center gap-2 ${
                      decision === 'reject'
                        ? 'border-red-600 text-red-600 hover:bg-red-50'
                        : ''
                    }`}
                    onClick={() => setDecision('reject')}
                  >
                    <X className='h-4 w-4' />
                    Reject
                  </Button>
                </div>

                {decision === 'reject' && (
                  <div className='space-y-2'>
                    <div className='text-sm font-medium'>
                      Reason for rejection (Required)
                    </div>
                    <Textarea
                      placeholder='Please provide a reason for rejection...'
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                  </div>
                )}

                <Button
                  className='w-full'
                  disabled={!decision || (decision === 'reject' && !comment)}
                >
                  Submit Decision
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Need Help?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-sm text-muted-foreground'>
                  <p className='mb-2'>
                    If you have any questions about this internship application
                    or need assistance, please contact the coordinator.
                  </p>
                  <p>
                    <span className='font-medium'>Coordinator:</span> John Doe
                    <br />
                    <span className='font-medium'>Email:</span>{' '}
                    coordinator@hu.edu.tr
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}