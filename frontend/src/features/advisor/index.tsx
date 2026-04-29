import { useState } from 'react'
import {
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  X,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'

type ApprovalStatus = 'pending' | 'approved' | 'rejected'

const mockData = {
  stats: {
    pendingApprovals: 3,
    approvedThisMonth: 12,
    avgReviewTime: '2.5 days',
    rejectionRate: '8%',
  },
  pendingApprovals: [
    {
      id: 1,
      studentName: 'A*** Y***',
      studentId: 'b21000001',
      course: 'BBM325',
      company: 'EvilCorp Inc',
      position: 'Software Developer Intern',
      submittedDate: '25 Apr 2026',
      gpa: 3.2,
      completedCredits: 120,
    },
    {
      id: 2,
      studentName: 'B*** K***',
      studentId: 'b21000002',
      course: 'BBM325',
      company: 'Tech Solutions A.Ş',
      position: 'Backend Developer',
      submittedDate: '24 Apr 2026',
      gpa: 3.5,
      completedCredits: 135,
    },
    {
      id: 3,
      studentName: 'C*** M***',
      studentId: 'b21000003',
      course: 'BBM425',
      company: 'Innovation Labs',
      position: 'Full Stack Developer',
      submittedDate: '23 Apr 2026',
      gpa: 3.8,
      completedCredits: 145,
    },
  ],
  selectedApplication: {
    studentName: 'A*** Y***',
    studentId: 'b21000001',
    department: 'Computer Engineering',
    company: 'EvilCorp Inc',
    position: 'Software Developer Intern',
    course: 'BBM325',
    startDate: '01 June 2026',
    endDate: '31 July 2026',
    duration: '60 days (42 working days)',
    gpa: 3.2,
    completedCredits: 120,
    courses: ['BBM301', 'BBM302', 'BBM321', 'BBM341', 'BBM351'],
    failedCourses: [],
    internshipDescription:
      'The student will work on company internal tools and participate in agile development processes.',
  },
}

function StatCard({
  label,
  value,
  sub,
  color,
}: {
  label: string
  value: string | number
  sub: string
  color: 'red' | 'blue' | 'green' | 'amber'
}) {
  const colorClasses = {
    red: 'bg-red-100 dark:bg-red-950 text-red-600',
    blue: 'bg-blue-100 dark:bg-blue-950 text-blue-600',
    green: 'bg-green-100 dark:bg-green-950 text-green-600',
    amber: 'bg-amber-100 dark:bg-amber-950 text-amber-600',
  }

  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <CardTitle className='text-sm font-medium'>{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`inline-flex rounded-lg p-2 ${colorClasses[color]}`}>
          {color === 'red' && <Clock className='h-4 w-4' />}
          {color === 'blue' && <CheckCircle2 className='h-4 w-4' />}
          {color === 'green' && <CalendarClock className='h-4 w-4' />}
          {color === 'amber' && <Building2 className='h-4 w-4' />}
        </div>
        <div className='mt-3 text-2xl font-bold'>{value}</div>
        <p className='text-xs text-muted-foreground'>{sub}</p>
      </CardContent>
    </Card>
  )
}

function StatusBadge({ status }: { status: ApprovalStatus }) {
  const statusConfig = {
    pending: {
      bg: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
      icon: <Clock className='h-3 w-3' />,
      label: 'Pending',
    },
    approved: {
      bg: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
      icon: <Check className='h-3 w-3' />,
      label: 'Approved',
    },
    rejected: {
      bg: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
      icon: <X className='h-3 w-3' />,
      label: 'Rejected',
    },
  }

  const config = statusConfig[status]

  return (
    <Badge className={config.bg}>
      {config.icon}
      {config.label}
    </Badge>
  )
}

function ApprovalRow({
  approval,
  onClick,
}: {
  approval: (typeof mockData.pendingApprovals)[0]
  onClick: () => void
}) {
  return (
    <div
      className='grid grid-cols-5 items-center gap-4 border-b border-border/50 py-3 last:border-0 hover:bg-muted/50 cursor-pointer'
      onClick={onClick}
    >
      <div className='flex items-center gap-3'>
        <div className='flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600 dark:bg-blue-950'>
          {approval.studentName
            .split(' ')
            .map((n) => n[0])
            .join('')}
        </div>
        <div>
          <div className='text-sm font-medium'>{approval.studentName}</div>
          <div className='text-xs text-muted-foreground'>{approval.studentId}</div>
        </div>
      </div>
      <div className='text-sm'>{approval.company}</div>
      <Badge variant='secondary'>{approval.course}</Badge>
      <div className='text-sm text-muted-foreground'>{approval.submittedDate}</div>
      <StatusBadge status='pending' />
    </div>
  )
}

function ReviewCard({
  application,
  onClose,
}: {
  application: typeof mockData.selectedApplication
  onClose: () => void
}) {
  return (
    <Card>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <CardTitle>Application Review</CardTitle>
          <Button variant='ghost' size='sm' onClick={onClose}>
            Close
          </Button>
        </div>
        <CardDescription>
          Review and make a decision on the internship application
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-6'>
        <div className='flex items-center gap-4'>
          <div className='flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-600 dark:bg-blue-950'>
            {application.studentName
              .split(' ')
              .map((n) => n[0])
              .join('')}
          </div>
          <div>
            <div className='text-lg font-semibold'>{application.studentName}</div>
            <div className='text-sm text-muted-foreground'>
              {application.studentId} · {application.department}
            </div>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-4 rounded-lg bg-muted p-4'>
          <div>
            <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
              Company
            </div>
            <div className='text-sm font-medium'>{application.company}</div>
          </div>
          <div>
            <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
              Position
            </div>
            <div className='text-sm font-medium'>{application.position}</div>
          </div>
          <div>
            <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
              GPA
            </div>
            <div className='text-sm font-medium'>{application.gpa}</div>
          </div>
          <div>
            <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
              Credits
            </div>
            <div className='text-sm font-medium'>{application.completedCredits}</div>
          </div>
        </div>

        <div>
          <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2'>
            Course History
          </div>
          <div className='flex flex-wrap gap-2'>
            {application.courses.map((course) => (
              <Badge key={course} variant='outline'>
                {course}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2'>
            Failed Courses
          </div>
          {application.failedCourses.length === 0 ? (
            <div className='text-sm text-green-600'>None</div>
          ) : (
            <div className='flex flex-wrap gap-2'>
              {application.failedCourses.map((course) => (
                <Badge key={course} variant='destructive'>
                  {course}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2'>
            Comments (Optional)
          </div>
          <Textarea placeholder='Add your comments about this application...' />
        </div>

        <div className='flex gap-3'>
          <Button className='flex-1 gap-2'>
            <CheckCircle2 className='h-4 w-4' />
            Approve
          </Button>
          <Button variant='outline' className='flex-1 gap-2 text-red-600 hover:text-red-600'>
            <X className='h-4 w-4' />
            Reject
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function AdvisorDashboard() {
  const [selectedApp, setSelectedApp] = useState<number | null>(null)

  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Advisor Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>
            Academic Advisor Dashboard
          </h1>
        </div>
      </div>

      <div className='mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard
          label='Pending Approvals'
          value={mockData.stats.pendingApprovals}
          sub='Awaiting your review'
          color='red'
        />
        <StatCard
          label='Approved This Month'
          value={mockData.stats.approvedThisMonth}
          sub='Applications approved'
          color='blue'
        />
        <StatCard
          label='Avg Review Time'
          value={mockData.stats.avgReviewTime}
          sub='Time to review'
          color='green'
        />
        <StatCard
          label='Rejection Rate'
          value={mockData.stats.rejectionRate}
          sub='This semester'
          color='amber'
        />
      </div>

      <div className='grid gap-4 lg:grid-cols-7'>
        <div className='space-y-4 lg:col-span-4'>
          <Card>
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
              <CardDescription>
                Applications awaiting your academic approval
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='rounded-lg border'>
                <div className='grid grid-cols-5 gap-4 border-b bg-muted/50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  <div>Student</div>
                  <div>Company</div>
                  <div>Course</div>
                  <div>Submitted</div>
                  <div>Status</div>
                </div>
                {mockData.pendingApprovals.map((approval) => (
                  <ApprovalRow
                    key={approval.id}
                    approval={approval}
                    onClick={() => setSelectedApp(approval.id)}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='space-y-4 lg:col-span-3'>
          {selectedApp ? (
            <ReviewCard
              application={mockData.selectedApplication}
              onClose={() => setSelectedApp(null)}
            />
          ) : (
            <Card>
              <CardContent className='flex h-64 items-center justify-center'>
                <div className='text-center text-muted-foreground'>
                  <FileText className='mx-auto h-8 w-8 mb-2 opacity-50' />
                  <p className='text-sm'>Select an application to review</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}