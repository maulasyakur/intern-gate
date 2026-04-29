import { Link } from '@tanstack/react-router'
import {
  Bell,
  Building2,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  FileText,
  Plus,
  Users,
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

const mockData = {
  internship: {
    course: 'BBM325',
    company: 'Tech Company A.Ş.',
    status: 'Active',
    startDate: '15/01/2025',
    endDate: '15/06/2025',
    workingDays: 90,
    completedDays: 45,
  },
  deadlines: [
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
    {
      id: 3,
      title: 'BBM425 Application',
      course: 'BBM425',
      dueDate: 'Next semester',
      daysLeft: null,
      urgent: false,
    },
  ],
  notifications: [
    {
      id: 1,
      text: 'Your internship report is due in 15 days',
      time: '2 hours ago',
      unread: true,
      type: 'urgent',
    },
    {
      id: 2,
      text: 'Supervisor has confirmed your internship',
      time: '2 days ago',
      unread: true,
      type: 'success',
    },
    {
      id: 3,
      text: 'Coordinator approved your application',
      time: '5 days ago',
      unread: true,
      type: 'info',
    },
  ],
  documents: {
    submitted: 2,
    required: 3,
  },
}

function ProgressSteps({
  steps,
}: {
  steps: { label: string; status: 'done' | 'active' | 'pending' }[]
}) {
  return (
    <div className='flex items-center gap-2'>
      {steps.map((step, index) => (
        <div key={index} className='flex items-center gap-2'>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className={`flex items-center gap-2 ${
                    step.status === 'done'
                      ? 'text-green-600'
                      : step.status === 'active'
                        ? 'text-red-600'
                        : 'text-muted-foreground'
                  }`}
                >
                  <div
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                      step.status === 'done'
                        ? 'bg-green-600 text-white'
                        : step.status === 'active'
                          ? 'bg-red-600 text-white'
                          : 'bg-border text-muted-foreground'
                    }`}
                  >
                    {step.status === 'done' ? (
                      <CheckCircle2 className='h-3 w-3' />
                    ) : (
                      index + 1
                    )}
                  </div>
                  <span className='hidden text-xs font-medium sm:inline'>
                    {step.label}
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{step.label}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          {index < steps.length - 1 && (
            <div
              className={`h-px w-8 ${
                step.status === 'done' ? 'bg-green-600' : 'bg-border'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  )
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

export function Dashboard() {
  const { auth } = useAuthStore()
  const userEmail = auth.user?.email || ''
  const userName = userEmail.split('@')[0] || 'Student'

  const progressSteps = [
    { label: 'Applied', status: 'done' as const },
    { label: 'Approved', status: 'done' as const },
    { label: 'Supervisor Confirmed', status: 'done' as const },
    { label: 'Submit Report', status: 'active' as const },
    { label: 'Finalised', status: 'pending' as const },
  ]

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
              Your internship report for {mockData.internship.course} is due in{' '}
              {mockData.deadlines[0].daysLeft} days. Submit before{' '}
              {mockData.deadlines[0].dueDate} to avoid an invalid internship.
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
            <div className='text-2xl font-bold'>1</div>
            <p className='text-xs text-muted-foreground'>
              {mockData.internship.course} — In progress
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
            <div className='text-2xl font-bold'>
              {mockData.internship.completedDays}
            </div>
            <p className='text-xs text-muted-foreground'>
              of {mockData.internship.workingDays} required days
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
              {mockData.documents.submitted}/{mockData.documents.required}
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
            <div className='text-2xl font-bold'>
              {mockData.notifications.filter((n) => n.unread).length}
            </div>
            <p className='text-xs text-muted-foreground'>require attention</p>
          </CardContent>
        </Card>
      </div>

      <div className='grid gap-4 lg:grid-cols-7'>
        <div className='space-y-4 lg:col-span-4'>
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
                    {mockData.internship.course} — Active
                  </CardDescription>
                </div>
                <Badge variant='secondary' className='gap-1'>
                  <span className='h-1.5 w-1.5 rounded-full bg-green-500' />
                  Active
                </Badge>
              </div>
            </CardHeader>
            <CardContent className='space-y-4'>
              <ProgressSteps steps={progressSteps} />

              <div className='grid grid-cols-3 gap-3'>
                <div className='rounded-lg bg-muted p-3'>
                  <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                    Company
                  </div>
                  <div className='text-sm font-medium'>
                    {mockData.internship.company}
                  </div>
                </div>
                <div className='rounded-lg bg-muted p-3'>
                  <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                    Start Date
                  </div>
                  <div className='text-sm font-medium'>
                    {mockData.internship.startDate}
                  </div>
                </div>
                <div className='rounded-lg bg-muted p-3'>
                  <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                    End Date
                  </div>
                  <div className='text-sm font-medium'>
                    {mockData.internship.endDate}
                  </div>
                </div>
              </div>

              <div className='flex gap-2'>
                <Button size='sm'>
                  <FileText className='mr-2 h-4 w-4' />
                  Submit Report
                </Button>
                <Button size='sm' variant='outline'>
                  View Details
                </Button>
              </div>
            </CardContent>
          </Card>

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
                    {mockData.internship.course} compliance view
                  </CardDescription>
                </div>
                <Button size='sm' variant='ghost'>
                  View all
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className='flex items-center gap-3 border-b border-border/50 pb-3 last:border-0 last:pb-0'>
                <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                  <Building2 className='h-4 w-4 text-purple-600' />
                </div>
                <div className='min-w-0 flex-1'>
                  <div className='truncate text-sm font-medium'>
                    {mockData.internship.company}
                  </div>
                  <div className='text-xs text-muted-foreground'>
                    {mockData.internship.course} ·{' '}
                    {mockData.internship.completedDays} working days
                  </div>
                </div>
                <div className='text-right'>
                  <div className='text-xs text-muted-foreground'>
                    {mockData.internship.startDate} –{' '}
                    {mockData.internship.endDate}
                  </div>
                  <Badge variant='secondary' className='gap-1 text-xs'>
                    <span className='h-1.5 w-1.5 rounded-full bg-green-500' />
                    Active
                  </Badge>
                </div>
              </div>
              <div className='flex items-center gap-3 opacity-50'>
                <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-muted'>
                  <Building2 className='h-4 w-4 text-muted-foreground' />
                </div>
                <div className='min-w-0 flex-1'>
                  <div className='text-sm font-medium text-muted-foreground'>
                    BBM425 slot
                  </div>
                  <div className='text-xs text-muted-foreground'>
                    Not yet started
                  </div>
                </div>
                <div className='text-right'>
                  <div className='text-xs text-muted-foreground'>
                    Requires 1 semester gap
                  </div>
                  <Badge variant='outline' className='gap-1 text-xs'>
                    <span className='h-1.5 w-1.5 rounded-full bg-muted-foreground' />
                    Pending
                  </Badge>
                </div>
              </div>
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
              {mockData.deadlines.map((deadline) => (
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
                      {mockData.notifications.filter((n) => n.unread).length}{' '}
                      unread
                    </CardDescription>
                  </div>
                </div>
                <Button size='sm' variant='ghost'>
                  View all
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {mockData.notifications.map((notif) => (
                <NotificationItem
                  key={notif.id}
                  text={notif.text}
                  time={notif.time}
                  unread={notif.unread}
                  type={notif.type as 'urgent' | 'success' | 'info'}
                />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
