import { useState } from 'react'
import { Building2, CheckCircle2, Clock, FileEdit } from 'lucide-react'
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
import {
  usePendingCommitments,
  useRevisionCommitments,
  type AdvisorCommitmentResponseDTO,
} from './hooks'
import { format } from 'date-fns'

function getStatusBadgeVariant(status: string) {
  return status === 'AWAITING_ADVISOR' ? 'secondary' : 'outline'
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    AWAITING_ADVISOR: 'Awaiting Advisor',
    ADVISOR_REVISION_REQUIRED: 'Revision Required',
  }
  return labels[status] ?? status
}

export function AdvisorDashboard() {
  const navigate = useNavigate()
  const [activeFilter, setActiveFilter] = useState<
    'all' | 'pending' | 'revision'
  >('all')

  const {
    data: pendingCommitments,
    isLoading: isPendingLoading,
    isError: isPendingError,
    refetch: refetchPending,
  } = usePendingCommitments()

  const {
    data: revisionCommitments,
    isLoading: isRevisionLoading,
    isError: isRevisionError,
    refetch: refetchRevision,
  } = useRevisionCommitments()

  const isLoading = isPendingLoading || isRevisionLoading
  const isError = isPendingError || isRevisionError

  const allCommitments = [
    ...(pendingCommitments ?? []),
    ...(revisionCommitments ?? []),
  ]

  const filteredCommitments =
    activeFilter === 'all'
      ? allCommitments
      : activeFilter === 'pending'
        ? pendingCommitments ?? []
        : revisionCommitments ?? []

  const refetch = () => {
    refetchPending()
    refetchRevision()
  }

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
          label='Pending'
          value={pendingCommitments?.length ?? 0}
          sub='Awaiting your review'
          icon={Clock}
          color='red'
        />
        <StatCard
          label='Revision Required'
          value={revisionCommitments?.length ?? 0}
          sub='Student resubmissions'
          icon={FileEdit}
          color='amber'
        />
        <StatCard
          label='Total Commitments'
          value={allCommitments.length}
          sub='All active commitments'
          icon={Building2}
          color='blue'
        />
        <StatCard
          label='Processed'
          value={0}
          sub='Approved/rejected'
          icon={CheckCircle2}
          color='green'
        />
        <StatCard
          label='Revision Required'
          value={revisionCommitments?.length ?? 0}
          sub='Student resubmissions'
          icon={FileEdit}
          color='amber'
        />
        <StatCard
          label='Total Commitments'
          value={allCommitments.length}
          sub='All active commitments'
          icon={Building2}
          color='blue'
        />
        <StatCard
          label='Processed'
          value={0}
          sub='Approved/rejected'
          icon={CheckCircle2}
          color='green'
        />
      </div>

      <Card className='max-w-full overflow-auto'>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <div>
              <CardTitle>Commitments Awaiting Review</CardTitle>
              <CardDescription>
                Multidisciplinary commitments from students requiring your
                approval
              </CardDescription>
            </div>
            <div className='flex gap-2'>
              <Button
                size='sm'
                variant={activeFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setActiveFilter('all')}
              >
                All ({allCommitments.length})
              </Button>
              <Button
                size='sm'
                variant={activeFilter === 'pending' ? 'default' : 'outline'}
                onClick={() => setActiveFilter('pending')}
              >
                Pending ({pendingCommitments?.length ?? 0})
              </Button>
              <Button
                size='sm'
                variant={activeFilter === 'revision' ? 'default' : 'outline'}
                onClick={() => setActiveFilter('revision')}
              >
                Revision ({revisionCommitments?.length ?? 0})
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <SimpleTable
            data={filteredCommitments}
            rowKey={(c: AdvisorCommitmentResponseDTO) => c.id!}
            columns={[
              {
                header: 'Student',
                cell: (c: AdvisorCommitmentResponseDTO) => {
                  const name =
                    `${c.studentFirstName} ${c.studentLastName}`
                  return (
                    <div className='flex items-center gap-3'>
                      <div className='flex h-9 w-9 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-600 dark:bg-purple-950'>
                        {c.studentFirstName?.[0]}
                        {c.studentLastName?.[0]}
                      </div>
                      <div>
                        <div className='text-sm font-medium'>{name}</div>
                        <div className='text-xs text-muted-foreground'>
                          {c.studentEmail}
                        </div>
                      </div>
                    </div>
                  )
                },
              },
              {
                header: 'Company',
                cell: (c: AdvisorCommitmentResponseDTO) => (
                  <span className='text-sm'>{c.companyName}</span>
                ),
              },
              {
                header: 'Course',
                cell: (c: AdvisorCommitmentResponseDTO) => (
                  <div className='flex gap-1'>
                    <Badge variant='secondary'>BBM425</Badge>
                    {c.isMultidisciplinary && (
                      <Badge variant='outline' className='text-xs'>
                        Multi
                      </Badge>
                    )}
                  </div>
                ),
              },
              {
                header: 'Submitted',
                className: 'text-muted-foreground',
                cell: (c: AdvisorCommitmentResponseDTO) =>
                  c.createdAt
                    ? format(new Date(c.createdAt), 'dd MMM yyyy')
                    : 'N/A',
              },
              {
                header: 'Status',
                cell: (c: AdvisorCommitmentResponseDTO) => (
                  <Badge
                    variant={getStatusBadgeVariant(c.status!)}
                  >
                    {getStatusLabel(c.status!)}
                  </Badge>
                ),
              },
              {
                header: '',
                cell: (c: AdvisorCommitmentResponseDTO) => (
                  <Button
                    size='sm'
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate({
                        to: '/advisor/review-commitment/$commitmentId',
                        params: { commitmentId: String(c.id!) },
                      })
                    }}
                  >
                    Review
                  </Button>
                ),
              },
            ]}
            onRowClick={(c) =>
              navigate({
                to: '/advisor/review-commitment/$commitmentId',
                params: { commitmentId: String(c.id!) },
              })
            }
            isLoading={isLoading}
            error={isError ? 'Failed to load commitments' : null}
            onRetry={refetch}
            emptyMessage='No commitments found'
          />
        </CardContent>
      </Card>
    </>
  )
}
