import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  Bell,
  Building2,
  CalendarCheck,
  CalendarDays,
  CheckIcon,
  FileText,
  Loader2,
  Plus,
  Users,
} from 'lucide-react'
import { format, differenceInDays, parseISO } from 'date-fns'
import { useAuthStore } from '@/stores/auth-store'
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
import {
  Stepper,
  StepperItem,
  StepperIndicator,
  StepperSeparator,
  StepperTitle,
  StepperNav,
  StepperTrigger,
} from '@/components/reui/stepper'
import { toast } from 'sonner'

type Registration = {
  id?: number
  companyName?: string
  startDate?: string
  endDate?: string
  status?: string
  internshipType?: string
  commitmentDocumentPath?: string
}

type Report = {
  id?: number
  registrationId?: number
  companyName?: string
}

type StageStatus = 'completed' | 'active' | 'upcoming'

interface Stage {
  label: string
  status: StageStatus
}

const mockDeadlines = [
  {
    id: 1,
    title: 'Report Submission',
    course: 'BBM325',
    dueDate: '15/05/2025',
    daysLeft: 15,
    urgent: true,
  },
  {
    id: 2,
    title: 'Feedback Survey',
    course: 'BBM325',
    dueDate: '30/05/2025',
    daysLeft: 30,
    urgent: false,
  },
]

const mockNotifications = [
  {
    id: 1,
    text: 'Your internship report is due in 15 days',
    time: '2 hours ago',
    unread: true,
    type: 'urgent' as const,
  },
  {
    id: 2,
    text: 'Supervisor has confirmed your internship',
    time: '2 days ago',
    unread: true,
    type: 'success' as const,
  },
  {
    id: 3,
    text: 'Coordinator approved your application',
    time: '5 days ago',
    unread: true,
    type: 'info' as const,
  },
]

function getStages(status: string): Stage[] {
  const statusMap: Record<string, number> = {
    PENDING: 1,
    APPROVED: 2,
    AWAITING_SUPERVISOR: 2,
    ACTIVE: 3,
    REPORT_SUBMITTED: 4,
    REVISION_REQUIRED: 1,
    REJECTED: 1,
    SUPERVISOR_REJECTED: 2,
    FINALIZED_SUCCESSFUL: 5,
    FINALIZED_UNSUCCESSFUL: 5,
  }
  const activeStep = statusMap[status] ?? 1
  return [
    { label: 'Applied', status: activeStep > 1 ? 'completed' : activeStep === 1 ? 'active' : 'upcoming' },
    { label: 'Coord. Approved', status: activeStep > 2 ? 'completed' : activeStep === 2 ? 'active' : 'upcoming' },
    { label: 'Supervisor Confirmed', status: activeStep > 3 ? 'completed' : activeStep === 3 ? 'active' : 'upcoming' },
    { label: 'Submit Report', status: activeStep > 4 ? 'completed' : activeStep === 4 ? 'active' : 'upcoming' },
    { label: 'Finalised', status: activeStep >= 5 ? 'completed' : 'upcoming' },
  ]
}

function getStatusBadgeVariant(status: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    PENDING: 'outline',
    APPROVED: 'secondary',
    REVISION_REQUIRED: 'outline',
    AWAITING_SUPERVISOR: 'secondary',
    ACTIVE: 'default',
    REPORT_SUBMITTED: 'default',
    REJECTED: 'destructive',
    SUPERVISOR_REJECTED: 'destructive',
    FINALIZED_SUCCESSFUL: 'default',
    FINALIZED_UNSUCCESSFUL: 'destructive',
  }
  return variants[status] || 'secondary'
}

function formatDate(dateStr?: string) {
  if (!dateStr) return 'N/A'
  return format(parseISO(dateStr), 'dd/MM/yyyy')
}

function DeadlineItem({
  title,
  date,
  daysLeft,
  urgent,
}: {
  title: string
  date: string
  daysLeft: number | null
  urgent?: boolean
}) {
  return (
    <div className='flex items-center gap-3 border-b border-border/50 py-2.5 last:border-0 last:pb-0'>
      <div
        className={`h-1 w-1 flex-shrink-0 rounded-full ${
          urgent ? 'bg-red-500' : 'bg-amber-500'
        }`}
      />
      <div className='min-w-0 flex-1'>
        <div className='truncate text-sm font-medium'>{title}</div>
        <div className='truncate text-xs text-muted-foreground'>{date}</div>
      </div>
      <Badge
        variant={urgent ? 'destructive' : 'secondary'}
        className='flex-shrink-0 text-xs'
      >
        {daysLeft !== null ? `${daysLeft}d` : 'TBD'}
      </Badge>
    </div>
  )
}

function NotificationItem({
  text,
  time,
  unread,
  type,
}: {
  text: string
  time: string
  unread?: boolean
  type?: 'urgent' | 'success' | 'info'
}) {
  const dotColors = {
    urgent: 'bg-red-500',
    success: 'bg-green-500',
    info: 'bg-blue-500',
  }

  return (
    <div
      className={`flex gap-3 border-b border-border/50 py-3 last:border-0 last:pb-0 ${
        unread ? '-mx-3 rounded-md bg-muted/50 px-3' : ''
      }`}
    >
      <div
        className={`mt-1 h-2 w-2 flex-shrink-0 rounded-full ${
          unread ? dotColors[type || 'info'] : 'bg-transparent'
        }`}
      />
      <div className='min-w-0 flex-1'>
        <div
          className={`text-sm ${unread ? 'font-medium' : 'text-muted-foreground'}`}
        >
          {text}
        </div>
        <div className='text-xs text-muted-foreground'>{time}</div>
      </div>
    </div>
  )
}

function ProgressStepper({ stages }: { stages: Stage[] }) {
  const activeStep =
    stages.findIndex((s) => s.status === 'active') + 1 ||
    stages.findIndex((s) => s.status === 'completed') + 1 ||
    1

  return (
    <Stepper
      value={activeStep}
      indicators={{
        completed: <CheckIcon className='size-3.5' />,
      }}
    >
      <StepperNav>
        {stages.map((stage, index) => (
          <StepperItem
            key={index}
            step={index + 1}
            className='relative flex-1 items-start'
          >
            <StepperTrigger
              className='flex flex-col gap-2.5 disabled:opacity-100'
              disabled
            >
              <StepperIndicator>{index + 1}</StepperIndicator>
              <StepperTitle>{stage.label}</StepperTitle>
            </StepperTrigger>
            {stages.length > index + 1 && (
              <StepperSeparator className='absolute inset-x-0 top-2.5 left-[calc(50%+0.875rem)] m-0 group-data-[orientation=horizontal]/stepper-nav:w-[calc(100%-2rem+0.225rem)] group-data-[orientation=horizontal]/stepper-nav:flex-none group-data-[state=completed]/step:bg-primary' />
            )}
          </StepperItem>
        ))}
      </StepperNav>
    </Stepper>
  )
}

export function StudentDashboard() {
  const { auth } = useAuthStore()
  const userEmail = auth.user?.email || ''
  const userName = userEmail.split('@')[0] || 'Student'

  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [regRes, repRes] = await Promise.all([
          $api.GET('/api/v1/registrations/my'),
          $api.GET('/api/v1/reports/my'),
        ])
        setRegistrations(regRes.data || [])
        setReports(repRes.data || [])
      } catch {
        toast.error('Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const activeRegs = registrations.filter(
    (r) => r.status === 'ACTIVE'
  )
  const activeReg = activeRegs[0] ?? null

  const totalDays = activeReg?.startDate && activeReg?.endDate
    ? differenceInDays(parseISO(activeReg.endDate), parseISO(activeReg.startDate))
    : 0
  const completedDays = activeReg?.startDate
    ? Math.min(
        differenceInDays(new Date(), parseISO(activeReg.startDate)),
        totalDays
      )
    : 0

  const docSubmitted = activeReg
    ? (activeReg.commitmentDocumentPath ? 1 : 0) +
      (reports.some((r) => r.registrationId === activeReg.id) ? 1 : 0)
    : 0
  const docRequired = 2

  const unreadCount = mockNotifications.filter((n) => n.unread).length

  if (loading) {
    return (
      <div className='flex items-center justify-center p-12'>
        <Loader2 className='h-8 w-8 animate-spin text-primary' />
      </div>
    )
  }

  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Student Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>
            Welcome back, {userName}
          </h1>
        </div>
        <div className='flex items-center space-x-2'>
          <Button asChild>
            <Link to='/student/register'>
              <Plus className='mr-2 h-4 w-4' />
              New Application
            </Link>
          </Button>
        </div>
      </div>

      <div className='mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950/30'>
        <div className='flex items-start gap-3'>
          <Bell className='mt-0.5 h-4 w-4 text-amber-600' />
          <div>
            <div className='text-sm font-medium text-amber-800 dark:text-amber-300'>
              Report submission deadline approaching
            </div>
            <div className='text-xs text-amber-700 dark:text-amber-400'>
              Your internship report for{' '}
              {activeReg?.internshipType || 'BBM325'} is due soon. Submit before
              the deadline to avoid an invalid internship.
            </div>
          </div>
        </div>
      </div>

      <div className='mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Active Internship
            </CardTitle>
            <Building2 className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{activeRegs.length}</div>
            <p className='text-xs text-muted-foreground'>
              {activeReg
                ? `${activeReg.internshipType} — In progress`
                : 'No active internship'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Days Completed
            </CardTitle>
            <CalendarDays className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{completedDays}</div>
            <p className='text-xs text-muted-foreground'>
              of {totalDays} required days
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Documents</CardTitle>
            <FileText className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {docSubmitted}/{docRequired}
            </div>
            <p className='text-xs text-muted-foreground'>submitted so far</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Notifications</CardTitle>
            <Bell className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{unreadCount}</div>
            <p className='text-xs text-muted-foreground'>require attention</p>
          </CardContent>
        </Card>
      </div>

      <div className='grid gap-4 lg:grid-cols-7'>
        <div className='space-y-4 lg:col-span-4'>
          {activeReg ? (
            <Card>
              <CardHeader className='pb-2'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                    <Building2 className='h-4 w-4 text-purple-600' />
                  </div>
                  <div className='flex-1'>
                    <CardTitle className='text-base'>
                      Current Internship
                    </CardTitle>
                    <CardDescription>
                      {activeReg.internshipType} — Active
                    </CardDescription>
                  </div>
                  <Badge variant='secondary' className='gap-1'>
                    <span className='h-1.5 w-1.5 rounded-full bg-green-500' />
                    Active
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className='space-y-4'>
                <ProgressStepper
                  stages={getStages(activeReg.status || '')}
                />

                <div className='grid grid-cols-3 gap-3'>
                  <div className='rounded-lg bg-muted p-3'>
                    <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                      Company
                    </div>
                    <div className='truncate text-sm font-medium'>
                      {activeReg.companyName || 'N/A'}
                    </div>
                  </div>
                  <div className='rounded-lg bg-muted p-3'>
                    <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                      Start Date
                    </div>
                    <div className='text-sm font-medium'>
                      {formatDate(activeReg.startDate)}
                    </div>
                  </div>
                  <div className='rounded-lg bg-muted p-3'>
                    <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                      End Date
                    </div>
                    <div className='text-sm font-medium'>
                      {formatDate(activeReg.endDate)}
                    </div>
                  </div>
                </div>

                <div className='flex gap-2'>
                  <Button size='sm' asChild>
                    <Link to='/student/internships'>
                      <FileText className='mr-2 h-4 w-4' />
                      Submit Report
                    </Link>
                  </Button>
                  <Button size='sm' variant='outline' asChild>
                    <Link to='/student/internships'>
                      View Details
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className='flex flex-col items-center justify-center py-10'>
                <Building2 className='h-12 w-12 text-muted-foreground' />
                <p className='mt-4 text-muted-foreground'>
                  No active internship.
                </p>
                <Button className='mt-4' asChild>
                  <Link to='/student/register'>
                    <Plus className='mr-2 h-4 w-4' />
                    Apply for Internship
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950'>
                  <Users className='h-4 w-4 text-blue-600' />
                </div>
                <div className='flex-1'>
                  <CardTitle className='text-base'>
                    Internship History
                  </CardTitle>
                  <CardDescription>
                    Your registration history
                  </CardDescription>
                </div>
                <Button size='sm' variant='ghost' asChild>
                  <Link to='/student/internships'>View all</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {registrations.length === 0 ? (
                <p className='py-4 text-center text-sm text-muted-foreground'>
                  No registrations yet.
                </p>
              ) : (
                registrations.map((reg) => (
                  <div
                    key={reg.id}
                    className='flex items-center gap-3 border-b border-border/50 pb-3 last:border-0 last:pb-0'
                  >
                    <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                      <Building2 className='h-4 w-4 text-purple-600' />
                    </div>
                    <div className='min-w-0 flex-1'>
                      <div className='truncate text-sm font-medium'>
                        {reg.companyName}
                      </div>
                      <div className='text-xs text-muted-foreground'>
                        {reg.internshipType} · {formatDate(reg.startDate)} –{' '}
                        {formatDate(reg.endDate)}
                      </div>
                    </div>
                    <div className='text-right'>
                      <Badge
                        variant={getStatusBadgeVariant(reg.status || '')}
                        className='gap-1 text-xs'
                      >
                        {reg.status}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className='space-y-4 lg:col-span-3'>
          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950'>
                  <CalendarCheck className='h-4 w-4 text-amber-600' />
                </div>
                <div>
                  <CardTitle className='text-base'>
                    Upcoming Deadlines
                  </CardTitle>
                  <CardDescription>Don&apos;t miss these dates</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {mockDeadlines.map((deadline) => (
                <DeadlineItem
                  key={deadline.id}
                  title={deadline.title}
                  date={`${deadline.course} · Due ${deadline.dueDate}`}
                  daysLeft={deadline.daysLeft}
                  urgent={deadline.urgent}
                />
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 dark:bg-red-950'>
                    <Bell className='h-4 w-4 text-red-600' />
                  </div>
                  <div>
                    <CardTitle className='text-base'>Notifications</CardTitle>
                    <CardDescription>
                      {unreadCount} unread
                    </CardDescription>
                  </div>
                </div>
                <Button size='sm' variant='ghost' asChild>
                  <Link to='/student/notifications'>View all</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {mockNotifications.map((notif) => (
                <NotificationItem
                  key={notif.id}
                  text={notif.text}
                  time={notif.time}
                  unread={notif.unread}
                  type={notif.type}
                />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
