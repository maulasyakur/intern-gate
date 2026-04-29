import { useState } from 'react'
import {
  Building2,
  CheckCircle2,
  Clock,
  FileEdit,
} from 'lucide-react'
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
import { usePendingCommitments, useRevisionCommitments } from './hooks'
import { format } from 'date-fns'
import type { AdvisorCommitmentResponseDTO } from './hooks'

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
          {color === 'amber' && <FileEdit className='h-4 w-4' />}
          {color === 'blue' && <Building2 className='h-4 w-4' />}
          {color === 'green' && <CheckCircle2 className='h-4 w-4' />}
        </div>
        <div className='mt-3 text-2xl font-bold'>{value}</div>
        <p className='text-xs text-muted-foreground'>{sub}</p>
      </CardContent>
    </Card>
  )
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
        <Skeleton className='h-6 w-24' />
      </TableCell>
      <TableCell>
        <Skeleton className='h-8 w-16' />
      </TableCell>
    </TableRow>
  )
}

function CommitmentRow({
  commitment,
  onReview,
}: {
  commitment: AdvisorCommitmentResponseDTO
  onReview: (id: number) => void
}) {
  const getStatusBadgeVariant = (status: string) => {
    return status === 'AWAITING_ADVISOR' ? 'secondary' : 'outline'
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      AWAITING_ADVISOR: 'Awaiting Advisor',
      ADVISOR_REVISION_REQUIRED: 'Revision Required',
    }
    return labels[status] ?? status
  }

  const studentName = `${commitment.studentFirstName} ${commitment.studentLastName}`

  return (
    <TableRow
      className='cursor-pointer hover:bg-muted/50'
      onClick={() => onReview(commitment.id!)}
    >
      <TableCell>
        <div className='flex items-center gap-3'>
          <div className='flex h-9 w-9 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-600 dark:bg-purple-950'>
            {commitment.studentFirstName?.[0]}{commitment.studentLastName?.[0]}
          </div>
          <div>
            <div className='text-sm font-medium'>{studentName}</div>
            <div className='text-xs text-muted-foreground'>
              {commitment.studentEmail}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className='text-sm'>{commitment.companyName}</TableCell>
      <TableCell>
        <Badge variant='secondary'>BBM425</Badge>
        {commitment.isMultidisciplinary && (
          <Badge variant='outline' className='ml-1 text-xs'>Multi</Badge>
        )}
      </TableCell>
      <TableCell className='text-sm text-muted-foreground'>
        {commitment.createdAt
          ? format(new Date(commitment.createdAt), 'dd MMM yyyy')
          : 'N/A'}
      </TableCell>
      <TableCell>
        <Badge variant={getStatusBadgeVariant(commitment.status!)}>
          {getStatusLabel(commitment.status!)}
        </Badge>
      </TableCell>
      <TableCell>
        <Button
          size='sm'
          onClick={(e) => {
            e.stopPropagation()
            onReview(commitment.id!)
          }}
        >
          Review
        </Button>
      </TableCell>
    </TableRow>
  )
}

export function AdvisorDashboard() {
  const navigate = useNavigate()
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'revision'>('all')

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
          color='red'
        />
        <StatCard
          label='Revision Required'
          value={revisionCommitments?.length ?? 0}
          sub='Student resubmissions'
          color='amber'
        />
        <StatCard
          label='Total Commitments'
          value={allCommitments.length}
          sub='All active commitments'
          color='blue'
        />
        <StatCard
          label='Processed'
          value={0}
          sub='Approved/rejected'
          color='green'
        />
      </div>

      <Card className='max-w-full overflow-auto'>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <div>
              <CardTitle>Commitments Awaiting Review</CardTitle>
              <CardDescription>
                Multidisciplinary commitments from students requiring your approval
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Status</TableHead>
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
                        Failed to load commitments
                      </p>
                      <Button size='sm' variant='outline' onClick={() => refetch()}>
                        Retry
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading &&
                !isError &&
                filteredCommitments.map((commitment) => (
                  <CommitmentRow
                    key={commitment.id}
                    commitment={commitment}
                    onReview={(id) =>
                      navigate({
                        to: '/advisor/review-commitment/$commitmentId',
                        params: { commitmentId: String(id) },
                      })
                    }
                  />
                ))}
              {!isLoading &&
                !isError &&
                filteredCommitments.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className='py-8 text-center text-muted-foreground'
                    >
                      No commitments found
                    </TableCell>
                  </TableRow>
                )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  )
}
