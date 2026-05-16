import { useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import {
  Building2,
  CalendarDays,
  CheckIcon,
  FileText,
  FileX,
  Plus,
  XCircle,
} from 'lucide-react'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SimpleTable } from '@/components/simple-table'
import {
  Stepper,
  StepperItem,
  StepperIndicator,
  StepperSeparator,
  StepperTitle,
  StepperNav,
  StepperTrigger,
} from '@/components/reui/stepper'
import {
  getRegistrations,
  getMyReports,
  type Registration,
  type InternshipReport,
} from '@/features/history-api'

function formatDate(dateStr: string) {
  try {
    return format(new Date(dateStr), 'dd/MM/yyyy')
  } catch {
    return dateStr
  }
}

function getStatusBadgeVariant(
  status: string,
): 'default' | 'secondary' | 'destructive' | 'outline' {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    PENDING: 'outline',
    APPROVED: 'secondary',
    AWAITING_SUPERVISOR: 'secondary',
    AWAITING_ADVISOR: 'secondary',
    ACTIVE: 'default',
    REPORT_SUBMITTED: 'secondary',
    EVALUATION_SUBMITTED: 'secondary',
    REJECTED: 'destructive',
    SUPERVISOR_REJECTED: 'destructive',
    ADVISOR_REJECTED: 'destructive',
    REVISION_REQUIRED: 'outline',
    ADVISOR_REVISION_REQUIRED: 'outline',
  }
  return map[status] ?? 'outline'
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: 'Pending',
    APPROVED: 'Approved',
    AWAITING_SUPERVISOR: 'Awaiting Supervisor',
    AWAITING_ADVISOR: 'Awaiting Advisor',
    ACTIVE: 'Active',
    REPORT_SUBMITTED: 'Report Submitted',
    EVALUATION_SUBMITTED: 'Evaluation Submitted',
    REJECTED: 'Rejected',
    SUPERVISOR_REJECTED: 'Rejected by Supervisor',
    ADVISOR_REJECTED: 'Rejected by Advisor',
    REVISION_REQUIRED: 'Revision Required',
    ADVISOR_REVISION_REQUIRED: 'Revision Required',
  }
  return labels[status] ?? status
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

interface MergedRecord extends Registration {
  report?: InternshipReport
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
  const queryClient = useQueryClient()

  const { data: registrations = [], isLoading: loadingRegs } = useQuery({
    queryKey: ['registrations'],
    queryFn: getRegistrations,
  })

  const { data: reports = [], isLoading: loadingReports } = useQuery({
    queryKey: ['reports'],
    queryFn: getMyReports,
  })

  const mergedData = useMemo((): MergedRecord[] => {
    const reportMap = new Map(
      reports.map((r) => [r.registrationId, r]),
    )
    return registrations.map((reg) => ({
      ...reg,
      report: reportMap.get(reg.id),
    }))
  }, [registrations, reports])

  async function handleWithdraw(id: number) {
    if (!confirm('Are you sure you want to withdraw this application?')) return

    try {
      await $api.DELETE('/api/v1/registrations/{id}', {
        params: { path: { id } },
      })
      queryClient.invalidateQueries({ queryKey: ['registrations'] })
      toast.success('Application withdrawn')
    } catch {
      toast.error('Failed to withdraw application')
    }
  }

  const isLoading = loadingRegs || loadingReports
  const hasNoData = !isLoading && registrations.length === 0

  if (isLoading) {
    return (
      <>
        <div className='mb-4 flex items-center justify-between space-y-2'>
          <div>
            <p className='text-sm text-muted-foreground'>Student Portal</p>
            <h1 className='text-2xl font-bold tracking-tight'>
              My Internships
            </h1>
          </div>
        </div>
        <div className='flex items-center justify-center p-8'>
          <div className='h-8 w-8 animate-spin rounded-full border-b-2 border-primary' />
        </div>
      </>
    )
  }

  if (hasNoData) {
    return (
      <>
        <div className='mb-4 flex items-center justify-between space-y-2'>
          <div>
            <p className='text-sm text-muted-foreground'>Student Portal</p>
            <h1 className='text-2xl font-bold tracking-tight'>
              My Internships
            </h1>
          </div>
          <Button asChild>
            <Link to='/student/register'>
              <Plus className='mr-2 h-4 w-4' />
              New Application
            </Link>
          </Button>
        </div>
        <Card>
          <CardContent className='flex flex-col items-center justify-center py-10'>
            <Building2 className='h-12 w-12 text-muted-foreground' />
            <p className='mt-4 text-muted-foreground'>
              No internships yet.
            </p>
            <Button className='mt-4' asChild>
              <Link to='/student/register'>Apply for Internship</Link>
            </Button>
          </CardContent>
        </Card>
      </>
    )
  }

  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Student Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>
            My Internships
          </h1>
        </div>
        <Button asChild>
          <Link to='/student/register'>
            <Plus className='mr-2 h-4 w-4' />
            New Application
          </Link>
        </Button>
      </div>

      <Tabs defaultValue='active'>
        <TabsList>
          <TabsTrigger value='active'>Active Internships</TabsTrigger>
          <TabsTrigger value='history'>History</TabsTrigger>
        </TabsList>

        <TabsContent value='active' className='mt-4'>
          <div className='space-y-4'>
            {registrations.map((registration) => (
              <RegistrationCard
                key={registration.id}
                registration={registration}
                onWithdraw={handleWithdraw}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value='history' className='mt-4'>
          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950'>
                  <CalendarDays className='h-4 w-4 text-blue-600' />
                </div>
                <div className='flex-1'>
                  <CardTitle className='text-base'>
                    All Internships
                  </CardTitle>
                  <CardDescription>
                    Complete compliance view
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <SimpleTable
                data={mergedData}
                rowKey='id'
                columns={[
                  {
                    header: 'Company',
                    cell: (r: MergedRecord) => (
                      <div className='flex items-center gap-2 font-medium'>
                        <Building2 className='h-4 w-4 text-purple-600' />
                        {r.companyName}
                      </div>
                    ),
                  },
                  {
                    header: 'Course',
                    cell: (r: MergedRecord) =>
                      r.internshipType ?? 'BBM325',
                  },
                  {
                    header: 'Start Date',
                    cell: (r: MergedRecord) => formatDate(r.startDate),
                  },
                  {
                    header: 'End Date',
                    cell: (r: MergedRecord) => formatDate(r.endDate),
                  },
                  {
                    header: 'Status',
                    cell: (r: MergedRecord) => (
                      <Badge
                        variant={getStatusBadgeVariant(r.status)}
                        className='gap-1'
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            r.status === 'ACTIVE'
                              ? 'bg-green-500'
                              : r.status.endsWith('REJECTED')
                                ? 'bg-red-500'
                                : 'bg-current'
                          }`}
                        />
                        {getStatusLabel(r.status)}
                      </Badge>
                    ),
                  },
                  {
                    header: 'Report',
                    cell: (r: MergedRecord) =>
                      r.report
                        ? (
                          <div className='flex items-center gap-2 text-sm'>
                            <FileText className='h-4 w-4 text-green-600' />
                            <span className='text-muted-foreground'>
                              {r.report.originalFileName}
                            </span>
                            <span className='text-xs text-muted-foreground'>
                              ({formatDate(r.report.submittedAt)})
                            </span>
                          </div>
                        )
                        : (
                          <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                            <FileX className='h-4 w-4' />
                            <span>Pending</span>
                          </div>
                        ),
                  },
                ]}
                isLoading={isLoading}
                emptyMessage='No internships yet.'
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  )
}
