import { useState } from 'react'
import { Building2, CalendarClock, CheckCircle2, Clock } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { SimpleTable } from '@/components/simple-table'
import { StatCard } from '@/components/stat-card'
import { useQuery } from '@tanstack/react-query'
import { $api } from '@/lib/api'
import { differenceInDays, parseISO, format } from 'date-fns'
import type { components } from '@/types/api-typegen'
import { useEvaluatedRegistrations } from './hooks-finalize'
import { ButtonGroup } from '@/components/ui/button-group'

type InternshipRegistrationResponseDTO =
  components['schemas']['InternshipRegistrationResponseDTO']
type FinalizationResponseDTO = components['schemas']['FinalizationResponseDTO']

type RegistrationDisplay = {
  id: number
  studentName: string
  studentId: string
  company: string
  course: 'BBM325' | 'BBM425'
  duration: string
  submittedDate: string
}

export function mapRegistrationToDisplay(
  app: InternshipRegistrationResponseDTO
): RegistrationDisplay {
  const start = parseISO(app.startDate!)
  const end = parseISO(app.endDate!)
  const durationDays = differenceInDays(end, start)

  return {
    id: app.id!,
    studentName: 'Student',
    studentId: `APP-${String(app.id).padStart(4, '0')}`,
    company: app.companyName!,
    course: app.internshipType!,
    duration: `${durationDays} days`,
    submittedDate: format(parseISO(app.createdAt!), 'dd MMM yyyy'),
  }
}

type EvaluatedDisplay = {
  id: number
  studentName: string
  company: string
  course: string
  evaluatedDate: string
  finalGrade: number | undefined
  status: string
}

function mapEvaluatedToDisplay(app: FinalizationResponseDTO): EvaluatedDisplay {
  return {
    id: app.registrationId!,
    studentName:
      `${app.studentFirstName || ''} ${app.studentLastName || ''}`.trim(),
    company: app.companyName || '',
    course: app.internshipType || '',
    evaluatedDate: app.evaluationSubmittedAt
      ? format(new Date(app.evaluationSubmittedAt), 'dd MMM yyyy')
      : 'N/A',
    finalGrade: app.finalGrade,
    status: app.status || '',
  }
}

export function CoordinatorDashboard() {
  const [activeFilter, setActiveFilter] = useState<'all' | 'BBM325' | 'BBM425'>(
    'all'
  )
  const navigate = useNavigate()

  const {
    data: registrations,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['pending-registrations'],
    queryFn: async () => {
      const { data, error } = await $api.GET('/api/v1/registrations/pending')
      if (error) throw new Error('Failed to fetch pending applications')
      return data ?? []
    },
  })

  const {
    data: evaluatedData,
    isLoading: isEvaluatedLoading,
    isError: isEvaluatedError,
    refetch: refetchEvaluated,
  } = useEvaluatedRegistrations()

  const displayData = (registrations ?? []).map(mapRegistrationToDisplay)
  const evaluatedDisplay = (evaluatedData ?? []).map(mapEvaluatedToDisplay)

  const filteredRegistrations =
    activeFilter === 'all'
      ? displayData
      : displayData.filter((app) => app.course === activeFilter)

  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Coordinator Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>
            Coordinator Dashboard
          </h1>
        </div>
      </div>

      <div className='mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard
          label='Pending'
          value={displayData.length}
          sub='Awaiting your action'
          icon={Clock}
          color='red'
        />
        <StatCard
          label='Awaiting Supervisor'
          value={0}
          sub='Token sent, pending confirm'
          icon={CalendarClock}
          color='amber'
        />
        <StatCard
          label='Evaluated'
          value={evaluatedDisplay.length}
          sub='Ready for finalization'
          icon={Building2}
          color='blue'
        />
        <StatCard
          label='Completed'
          value={0}
          sub='Finalized internships'
          icon={CheckCircle2}
          color='green'
        />
      </div>

      <div className='space-y-4'>
        <Card className='max-w-full overflow-auto'>
          <CardHeader>
            <div>
              <CardTitle>Pending Registrations</CardTitle>
              <CardDescription>
                Registrations submitted by students awaiting coordinator review
              </CardDescription>
            </div>
            <div className='flex w-full flex-col items-center justify-between gap-4 md:flex-row'>
              <ButtonGroup>
                <Button
                  size='sm'
                  variant={activeFilter === 'all' ? 'default' : 'outline'}
                  onClick={() => setActiveFilter('all')}
                >
                  All ({displayData.length})
                </Button>
                <Button
                  size='sm'
                  variant={activeFilter === 'BBM325' ? 'default' : 'outline'}
                  onClick={() => setActiveFilter('BBM325')}
                >
                  BBM325
                </Button>
                <Button
                  size='sm'
                  variant={activeFilter === 'BBM425' ? 'default' : 'outline'}
                  onClick={() => setActiveFilter('BBM425')}
                >
                  BBM425
                </Button>
              </ButtonGroup>
            </div>
          </CardHeader>
          <CardContent>
            <SimpleTable
              data={filteredRegistrations}
              rowKey='id'
              columns={[
                {
                  header: 'Student',
                  cell: (r: RegistrationDisplay) => (
                    <div className='flex items-center gap-3'>
                      <div className='flex h-9 w-9 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-600 dark:bg-purple-950'>
                        {r.studentName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </div>
                      <div>
                        <div className='text-sm font-medium'>
                          {r.studentName}
                        </div>
                        <div className='text-xs text-muted-foreground'>
                          {r.studentId}
                        </div>
                      </div>
                    </div>
                  ),
                },
                {
                  header: 'Company',
                  cell: (r: RegistrationDisplay) => (
                    <span className='text-sm'>{r.company}</span>
                  ),
                },
                {
                  header: 'Course',
                  cell: (r: RegistrationDisplay) => (
                    <Badge variant='secondary'>{r.course}</Badge>
                  ),
                },
                {
                  header: 'Duration',
                  className: 'text-muted-foreground',
                  cell: (r: RegistrationDisplay) => r.duration,
                },
                {
                  header: 'Submitted',
                  className: 'text-muted-foreground',
                  cell: (r: RegistrationDisplay) => r.submittedDate,
                },
                {
                  header: '',
                  cell: (r: RegistrationDisplay) => (
                    <Button
                      size='sm'
                      onClick={(e) => {
                        e.stopPropagation()
                        navigate({
                          to: '/coordinator/approve-registration/$internshipId',
                          params: { internshipId: String(r.id) },
                        })
                      }}
                    >
                      Review
                    </Button>
                  ),
                },
              ]}
              onRowClick={(r) =>
                navigate({
                  to: '/coordinator/approve-registration/$internshipId',
                  params: { internshipId: String(r.id) },
                })
              }
              isLoading={isLoading}
              error={isError ? 'Failed to load pending registrations' : null}
              onRetry={refetch}
              emptyMessage='No pending registration found'
            />
          </CardContent>
        </Card>

        <Card className='max-w-full overflow-auto'>
          <CardHeader>
            <CardTitle>Evaluated Internships</CardTitle>
            <CardDescription>
              Internships with supervisor evaluation submitted, ready for
              finalization
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SimpleTable
              data={evaluatedDisplay}
              rowKey='id'
              columns={[
                {
                  header: 'Student',
                  cell: (e: EvaluatedDisplay) => (
                    <div className='flex items-center gap-3'>
                      <div className='flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-600 dark:bg-green-950'>
                        {e.studentName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </div>
                      <div className='text-sm font-medium'>{e.studentName}</div>
                    </div>
                  ),
                },
                {
                  header: 'Company',
                  cell: (e: EvaluatedDisplay) => (
                    <span className='text-sm'>{e.company}</span>
                  ),
                },
                {
                  header: 'Course',
                  cell: (e: EvaluatedDisplay) => (
                    <Badge variant='secondary'>{e.course}</Badge>
                  ),
                },
                {
                  header: 'Evaluated Date',
                  className: 'text-muted-foreground',
                  cell: (e: EvaluatedDisplay) => e.evaluatedDate,
                },
                {
                  header: 'Grade',
                  className: 'text-muted-foreground',
                  cell: (e: EvaluatedDisplay) => e.finalGrade ?? 'N/A',
                },
                {
                  header: 'Status',
                  cell: (e: EvaluatedDisplay) => (
                    <Badge variant='secondary'>{e.status}</Badge>
                  ),
                },
                {
                  header: '',
                  cell: (e: EvaluatedDisplay) => (
                    <Button
                      size='sm'
                      onClick={(eve) => {
                        eve.stopPropagation()
                        navigate({
                          to: '/coordinator/finalize-registration/$internshipId',
                          params: { internshipId: String(e.id) },
                        })
                      }}
                    >
                      Finalize
                    </Button>
                  ),
                },
              ]}
              onRowClick={(e) =>
                navigate({
                  to: '/coordinator/finalize-registration/$internshipId',
                  params: { internshipId: String(e.id) },
                })
              }
              isLoading={isEvaluatedLoading}
              error={
                isEvaluatedError ? 'Failed to load evaluated internships' : null
              }
              onRetry={refetchEvaluated}
              emptyMessage='No evaluated internships found'
            />
          </CardContent>
        </Card>
      </div>
    </>
  )
}
