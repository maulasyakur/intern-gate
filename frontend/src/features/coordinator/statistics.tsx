import { useQuery } from '@tanstack/react-query'
import { BarChart3, GraduationCap, FileText, CheckCircle2 } from 'lucide-react'
import { $api } from '@/lib/api'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { SimpleTable } from '@/components/simple-table'
import { StatCard } from '@/components/stat-card'
import { Badge } from '@/components/ui/badge'

type Statistics = {
  registrationsByStatus: Record<string, number>
  registrationsByCourseType: Record<string, number>
  eligibleStudentCounts: { bbm325: number; bbm425: number; total: number }
  rosterCounts: { bbm325: number; bbm425: number }
  totalStudents: number
  totalRegistrations: number
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending coordinator review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  REVISION_REQUIRED: 'Revision required',
  AWAITING_SUPERVISOR: 'Awaiting supervisor',
  ACTIVE: 'Active internship',
  SUPERVISOR_REJECTED: 'Supervisor rejected',
  REPORT_SUBMITTED: 'Report submitted',
  EVALUATION_SUBMITTED: 'Evaluation submitted',
  FINALIZED_SUCCESSFUL: 'Finalized — passed',
  FINALIZED_UNSUCCESSFUL: 'Finalized — failed',
  AWAITING_ADVISOR: 'Awaiting advisor',
  ADVISOR_REJECTED: 'Advisor rejected',
  ADVISOR_REVISION_REQUIRED: 'Advisor revision required',
}

export function CoordinatorStatistics() {
  const { data, isLoading } = useQuery({
    queryKey: ['coordinator-statistics'],
    queryFn: async () => {
      const { data } = await $api.GET('/api/v1/coordinator/statistics')
      return (data as Statistics) ?? null
    },
  })

  if (isLoading) {
    return (
      <>
        <div className='mb-4'>
          <p className='text-sm text-muted-foreground'>Coordinator Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>Statistics</h1>
        </div>
        <p className='text-muted-foreground'>Loading…</p>
      </>
    )
  }

  if (!data) {
    return (
      <>
        <div className='mb-4'>
          <p className='text-sm text-muted-foreground'>Coordinator Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>Statistics</h1>
        </div>
        <p className='text-muted-foreground'>Result not found</p>
      </>
    )
  }

  const statusRows = Object.entries(data.registrationsByStatus)
    .map(([status, count]) => ({ status, count }))
    .sort((a, b) => b.count - a.count)

  const pendingReviews = data.registrationsByStatus['PENDING'] ?? 0
  const activeInternships = data.registrationsByStatus['ACTIVE'] ?? 0

  return (
    <>
      <div className='mb-4'>
        <p className='text-sm text-muted-foreground'>Coordinator Portal</p>
        <h1 className='text-2xl font-bold tracking-tight'>Statistics</h1>
      </div>

      <div className='mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard
          label='Total Registrations'
          value={data.totalRegistrations}
          icon={FileText}
          color='blue'
        />
        <StatCard
          label='Eligible Students'
          value={data.eligibleStudentCounts.total}
          sub={`${data.totalStudents} students total · BBM325 roster: ${data.rosterCounts.bbm325} · BBM425 roster: ${data.rosterCounts.bbm425}`}
          icon={GraduationCap}
          color='green'
        />
        <StatCard
          label='Pending Reviews'
          value={pendingReviews}
          icon={BarChart3}
          color='amber'
        />
        <StatCard
          label='Active Internships'
          value={activeInternships}
          icon={CheckCircle2}
          color='purple'
        />
      </div>

      <div className='grid gap-4 lg:grid-cols-2'>
        <Card>
          <CardHeader>
            <CardTitle>By Course Type</CardTitle>
            <CardDescription>
              Registrations and eligible students grouped by course code
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SimpleTable
              data={[
                {
                  course: 'BBM325',
                  registrations:
                    data.registrationsByCourseType['BBM325'] ?? 0,
                  eligible: data.eligibleStudentCounts.bbm325,
                  roster: data.rosterCounts.bbm325,
                },
                {
                  course: 'BBM425',
                  registrations:
                    data.registrationsByCourseType['BBM425'] ?? 0,
                  eligible: data.eligibleStudentCounts.bbm425,
                  roster: data.rosterCounts.bbm425,
                },
              ]}
              rowKey='course'
              columns={[
                {
                  header: 'Course',
                  cell: (r) => <Badge variant='outline'>{r.course}</Badge>,
                },
                {
                  header: 'Registrations',
                  className: 'text-muted-foreground',
                  cell: (r) => r.registrations,
                },
                {
                  header: 'Eligible Students',
                  className: 'text-muted-foreground',
                  cell: (r) => r.eligible,
                },
                {
                  header: 'BİLSİS Roster',
                  className: 'text-muted-foreground',
                  cell: (r) => r.roster,
                },
              ]}
              emptyMessage=''
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>By Status</CardTitle>
            <CardDescription>
              Current count for every internship registration status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SimpleTable
              data={statusRows}
              rowKey='status'
              columns={[
                {
                  header: 'Status',
                  cell: (r) => (
                    <span className='font-medium'>
                      {STATUS_LABELS[r.status] ?? r.status}
                    </span>
                  ),
                },
                {
                  header: 'Count',
                  className: 'text-muted-foreground',
                  cell: (r) => r.count,
                },
              ]}
              emptyMessage='No registrations yet'
            />
          </CardContent>
        </Card>
      </div>
    </>
  )
}
