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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { useQuery } from '@tanstack/react-query'
import { $api } from '@/lib/api'
import { differenceInDays, parseISO, format } from 'date-fns'
import type { components } from '@/types/api-typegen'
import { useEvaluatedRegistrations } from './hooks-finalize'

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

function SkeletonRow() {
  return (
    <TableRow>
      <TableCell>
        <div className='flex items-center gap-3'>
          <Skeleton className='h-9 w-9 rounded-full' />
          <div className='space-y-2'>
            <Skeleton className='h-4 w-24' />
            <Skeleton className='h-3 w-16' />
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Skeleton className='h-4 w-32' />
      </TableCell>
      <TableCell>
        <Skeleton className='h-6 w-16' />
      </TableCell>
      <TableCell>
        <Skeleton className='h-4 w-20' />
      </TableCell>
      <TableCell>
        <Skeleton className='h-4 w-24' />
      </TableCell>
      <TableCell>
        <Skeleton className='h-8 w-16' />
      </TableCell>
    </TableRow>
  )
}

function StatCard({
  label,
  value,
  sub,
  color,
}: {
  label: string
  value: number
  sub: string
  color: 'red' | 'amber' | 'blue' | 'green'
}) {
  const colorClasses = {
    red: 'bg-red-100 dark:bg-red-950 text-red-600',
    amber: 'bg-amber-100 dark:bg-amber-950 text-amber-600',
    blue: 'bg-blue-100 dark:bg-blue-950 text-blue-600',
    green: 'bg-green-100 dark:bg-green-950 text-green-600',
  }

  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <CardTitle className='text-sm font-medium'>{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`inline-flex rounded-lg p-2 ${colorClasses[color]}`}>
          {color === 'red' && <Clock className='h-4 w-4' />}
          {color === 'amber' && <CalendarClock className='h-4 w-4' />}
          {color === 'blue' && <Building2 className='h-4 w-4' />}
          {color === 'green' && <CheckCircle2 className='h-4 w-4' />}
        </div>
        <div className='mt-3 text-2xl font-bold'>{value}</div>
        <p className='text-xs text-muted-foreground'>{sub}</p>
      </CardContent>
    </Card>
  )
}

function RegistrationRow({
  registration,
  onReview,
}: {
  registration: RegistrationDisplay
  onReview: (id: number) => void
}) {
  return (
    <TableRow
      className='cursor-pointer hover:bg-muted/50'
      onClick={() => onReview(registration.id)}
    >
      <TableCell>
        <div className='flex items-center gap-3'>
          <div className='flex h-9 w-9 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-600 dark:bg-purple-950'>
            {registration.studentName
              .split(' ')
              .map((n) => n[0])
              .join('')}
          </div>
          <div>
            <div className='text-sm font-medium'>
              {registration.studentName}
            </div>
            <div className='text-xs text-muted-foreground'>
              {registration.studentId}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className='text-sm'>{registration.company}</TableCell>
      <TableCell>
        <Badge variant='secondary'>{registration.course}</Badge>
      </TableCell>
      <TableCell className='text-sm text-muted-foreground'>
        {registration.duration}
      </TableCell>
      <TableCell className='text-sm text-muted-foreground'>
        {registration.submittedDate}
      </TableCell>
      <TableCell>
        <Button
          size='sm'
          onClick={(e) => {
            e.stopPropagation()
            onReview(registration.id)
          }}
        >
          Review
        </Button>
      </TableCell>
    </TableRow>
  )
}

function EvaluatedRow({
  evaluated,
  onFinalize,
}: {
  evaluated: EvaluatedDisplay
  onFinalize: (id: number) => void
}) {
  return (
    <TableRow
      className='cursor-pointer hover:bg-muted/50'
      onClick={() => onFinalize(evaluated.id)}
    >
      <TableCell>
        <div className='flex items-center gap-3'>
          <div className='flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-600 dark:bg-green-950'>
            {evaluated.studentName
              .split(' ')
              .map((n) => n[0])
              .join('')}
          </div>
          <div>
            <div className='text-sm font-medium'>{evaluated.studentName}</div>
          </div>
        </div>
      </TableCell>
      <TableCell className='text-sm'>{evaluated.company}</TableCell>
      <TableCell>
        <Badge variant='secondary'>{evaluated.course}</Badge>
      </TableCell>
      <TableCell className='text-sm text-muted-foreground'>
        {evaluated.evaluatedDate}
      </TableCell>
      <TableCell className='text-sm text-muted-foreground'>
        {evaluated.finalGrade ?? 'N/A'}
      </TableCell>
      <TableCell>
        <Badge variant='secondary'>{evaluated.status}</Badge>
      </TableCell>
      <TableCell>
        <Button
          size='sm'
          onClick={(e) => {
            e.stopPropagation()
            onFinalize(evaluated.id)
          }}
        >
          Finalize
        </Button>
      </TableCell>
    </TableRow>
  )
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
          color='red'
        />
        <StatCard
          label='Awaiting Supervisor'
          value={0}
          sub='Token sent, pending confirm'
          color='amber'
        />
        <StatCard
          label='Evaluated'
          value={evaluatedDisplay.length}
          sub='Ready for finalization'
          color='blue'
        />
        <StatCard
          label='Completed'
          value={0}
          sub='Finalized internships'
          color='green'
        />
      </div>

      <div className='space-y-4'>
        <Card className='max-w-full overflow-auto'>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <div>
                <CardTitle>Pending Registrations</CardTitle>
                <CardDescription>
                  Registrations submitted by students awaiting coordinator
                  review
                </CardDescription>
              </div>
              <div className='flex gap-2'>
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
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <>
                    <SkeletonRow />
                    <SkeletonRow />
                    <SkeletonRow />
                  </>
                )}
                {isError && (
                  <TableRow>
                    <TableCell colSpan={6} className='py-8 text-center'>
                      <div className='space-y-2'>
                        <p className='text-sm text-muted-foreground'>
                          Failed to load pending registrations
                        </p>
                        <Button
                          size='sm'
                          variant='outline'
                          onClick={() => refetch()}
                        >
                          Retry
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading &&
                  !isError &&
                  filteredRegistrations.map((reg) => (
                    <RegistrationRow
                      key={reg.id}
                      registration={reg}
                      onReview={(id) =>
                        navigate({
                          to: '/coordinator/approve-registration/$internshipId',
                          params: { internshipId: String(id) },
                        })
                      }
                    />
                  ))}
                {!isLoading &&
                  !isError &&
                  filteredRegistrations.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className='py-8 text-center text-muted-foreground'
                      >
                        No pending registration found
                      </TableCell>
                    </TableRow>
                  )}
              </TableBody>
            </Table>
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Evaluated Date</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isEvaluatedLoading && (
                  <>
                    <SkeletonRow />
                    <SkeletonRow />
                  </>
                )}
                {isEvaluatedError && (
                  <TableRow>
                    <TableCell colSpan={7} className='py-8 text-center'>
                      <div className='space-y-2'>
                        <p className='text-sm text-muted-foreground'>
                          Failed to load evaluated internships
                        </p>
                        <Button
                          size='sm'
                          variant='outline'
                          onClick={() => refetchEvaluated()}
                        >
                          Retry
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
                {!isEvaluatedLoading &&
                  !isEvaluatedError &&
                  evaluatedDisplay.map((ev) => (
                    <EvaluatedRow
                      key={ev.id}
                      evaluated={ev}
                      onFinalize={(id) =>
                        navigate({
                          to: '/coordinator/finalize-registration/$internshipId',
                          params: { internshipId: String(id) },
                        })
                      }
                    />
                  ))}
                {!isEvaluatedLoading &&
                  !isEvaluatedError &&
                  evaluatedDisplay.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className='py-8 text-center text-muted-foreground'
                      >
                        No evaluated internships found
                      </TableCell>
                    </TableRow>
                  )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
