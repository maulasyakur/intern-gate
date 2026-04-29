import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Building2, CalendarDays, CheckIcon, Plus, XCircle } from 'lucide-react'
import { toast } from 'sonner'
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
import { Separator } from '@/components/ui/separator'
import {
  Stepper,
  StepperItem,
  StepperIndicator,
  StepperSeparator,
  StepperTitle,
  StepperNav,
  StepperTrigger,
} from '@/components/reui/stepper'

interface Registration {
  id: number
  companyName: string
  companyAddress: string
  supervisorEmail: string
  startDate: string
  endDate: string
  status: string
  coordinatorFeedback: string | null
  supervisorFeedback: string | null
  createdAt: string
}

type StageStatus = 'completed' | 'active' | 'upcoming'

interface Stage {
  number: number
  label: string
  status: StageStatus
}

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
  }
  const activeStep = statusMap[status] ?? 1
  return [
    {
      number: 1,
      label: 'Applied',
      status:
        activeStep > 1 ? 'completed' : activeStep === 1 ? 'active' : 'upcoming',
    },
    {
      number: 2,
      label: 'Coord. Approved',
      status:
        activeStep > 2 ? 'completed' : activeStep === 2 ? 'active' : 'upcoming',
    },
    {
      number: 3,
      label: 'Supervisor Confirmed',
      status:
        activeStep > 3 ? 'completed' : activeStep === 3 ? 'active' : 'upcoming',
    },
    {
      number: 4,
      label: 'Submit Report',
      status:
        activeStep > 4 ? 'completed' : activeStep === 4 ? 'active' : 'upcoming',
    },
    {
      number: 5,
      label: 'Finalised',
      status: activeStep >= 5 ? 'completed' : 'upcoming',
    },
  ]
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

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div className='flex flex-col gap-0.5 rounded-lg bg-muted/60 p-3'>
      <span className='text-[10px] font-semibold tracking-widest text-muted-foreground uppercase'>
        {label}
      </span>
      <span className='truncate text-sm font-medium'>{value}</span>
    </div>
  )
}

function getStatusBadgeVariant(
  status: string
): 'default' | 'secondary' | 'destructive' | 'outline' {
  const variants: Record<
    string,
    'default' | 'secondary' | 'destructive' | 'outline'
  > = {
    PENDING: 'outline',
    APPROVED: 'secondary',
    REVISION_REQUIRED: 'outline',
    AWAITING_SUPERVISOR: 'secondary',
    ACTIVE: 'default',
    REPORT_SUBMITTED: 'default',
    REJECTED: 'destructive',
    SUPERVISOR_REJECTED: 'destructive',
  }
  return variants[status] || 'secondary'
}

function RegistrationCard({
  registration,
  onWithdraw,
}: {
  registration: Registration
  onWithdraw: (id: number) => void
}) {
  const stages = getStages(registration.status)
  const statusVariant = getStatusBadgeVariant(registration.status)

  return (
    <Card>
      <CardHeader className='pb-2'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            <div className='flex h-9 w-9 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-950'>
              <Building2 className='h-4 w-4 text-purple-600' />
            </div>
            <div>
              <CardTitle className='text-base'>
                {registration.companyName}
              </CardTitle>
              <CardDescription className='text-xs'>
                {registration.startDate} → {registration.endDate}
              </CardDescription>
            </div>
          </div>
          <Badge variant={statusVariant}>• {registration.status}</Badge>
        </div>
      </CardHeader>

      <Separator />

      <CardContent className='pt-4'>
        <ProgressStepper stages={stages} />
      </CardContent>

      <Separator />

      <CardContent className='pt-4'>
        <div className='grid grid-cols-2 gap-3 md:grid-cols-3'>
          <InfoCell label='Company' value={registration.companyName} />
          <InfoCell
            label='Company Address'
            value={registration.companyAddress}
          />
          <InfoCell label='Start Date' value={registration.startDate} />
          <InfoCell label='End Date' value={registration.endDate} />
          <InfoCell
            label='Supervisor Email'
            value={registration.supervisorEmail}
          />
          {registration.coordinatorFeedback && (
            <InfoCell
              label='Coordinator Feedback'
              value={registration.coordinatorFeedback}
            />
          )}
          {registration.supervisorFeedback && (
            <InfoCell
              label='Supervisor Feedback'
              value={registration.supervisorFeedback}
            />
          )}
        </div>
      </CardContent>

      {registration.status === 'PENDING' && (
        <CardContent>
          <Button
            variant='ghost'
            size='sm'
            className='text-muted-foreground hover:text-destructive'
            onClick={() => onWithdraw(registration.id)}
          >
            <XCircle className='mr-2 h-4 w-4' />
            Withdraw Application
          </Button>
        </CardContent>
      )}
    </Card>
  )
}

export default function MyInternships() {
  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchRegistrations() {
      try {
        const { data } = await $api.GET('/api/v1/registrations/my')
        console.log(data)
        setRegistrations(data || [])
      } catch {
        toast.error('Failed to load registrations')
      } finally {
        setLoading(false)
      }
    }
    fetchRegistrations()
  }, [])

  async function handleWithdraw(id: number) {
    if (!confirm('Are you sure you want to withdraw this application?')) return

    try {
      await $api.DELETE('/api/v1/registrations/{id}', { params: { path: { id } } })
      setRegistrations((prev) => prev.filter((r) => r.id !== id))
      toast.success('Application withdrawn')
    } catch {
      toast.error('Failed to withdraw application')
    }
  }

  if (loading) {
    return (
      <div className='flex items-center justify-center p-8'>
        <div className='h-8 w-8 animate-spin rounded-full border-b-2 border-primary'></div>
      </div>
    )
  }

  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Student Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>My Internships</h1>
        </div>
        <Button asChild>
          <Link to='/student/register'>
            <Plus className='mr-2 h-4 w-4' />
            New Application
          </Link>
        </Button>
      </div>

      {registrations.length === 0 ? (
        <Card>
          <CardContent className='flex flex-col items-center justify-center py-10'>
            <Building2 className='h-12 w-12 text-muted-foreground' />
            <p className='mt-4 text-muted-foreground'>No registrations yet.</p>
            <Button className='mt-4' asChild>
              <Link to='/student/register'>Apply for Internship</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className='grid gap-4 lg:grid-cols-3'>
          <div className='space-y-4 lg:col-span-2'>
            {registrations.map((registration) => (
              <RegistrationCard
                key={registration.id}
                registration={registration}
                onWithdraw={handleWithdraw}
              />
            ))}
          </div>

          <div className='space-y-4'>
            <Card>
              <CardHeader className='pb-2'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950'>
                    <CalendarDays className='h-4 w-4 text-blue-600' />
                  </div>
                  <div className='flex-1'>
                    <CardTitle className='text-base'>
                      Internship History
                    </CardTitle>
                    <CardDescription>Your registration history</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {registrations.length === 0 ? (
                  <p className='text-sm text-muted-foreground'>
                    No history yet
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
                          {reg.startDate} - {reg.endDate}
                        </div>
                      </div>
                      <Badge
                        variant={getStatusBadgeVariant(reg.status)}
                        className='text-xs'
                      >
                        {reg.status}
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </>
  )
}
