import { useState } from 'react'
import { ArrowLeft, CheckCircle2, XCircle, FileEdit, FileText } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { $api } from '@/lib/api'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Route } from '@/routes/_authenticated/advisor/review-commitment/$commitmentId'
import { format } from 'date-fns'

export function ReviewCommitment() {
  const { commitmentId } = Route.useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [feedback, setFeedback] = useState('')
  const [action, setAction] = useState<'approve' | 'reject' | 'revision' | null>(null)

  const { data: pendingCommitments, isLoading: isPendingLoading } = useQuery({
    queryKey: ['pending-commitments'],
    queryFn: async () => {
      const { data } = await $api.GET('/api/v1/advisor/commitments/pending')
      return data ?? []
    },
  })

  const { data: revisionCommitments, isLoading: isRevisionLoading } = useQuery({
    queryKey: ['revision-commitments'],
    queryFn: async () => {
      const { data } = await $api.GET('/api/v1/advisor/commitments/revision')
      return data ?? []
    },
  })

  const isLoading = isPendingLoading || isRevisionLoading

  const allCommitments = [
    ...(pendingCommitments ?? []),
    ...(revisionCommitments ?? []),
  ]

  const commitment = allCommitments.find((c) => c.id === Number(commitmentId))

  const approveMutation = useMutation({
    mutationFn: async () => {
      await $api.PUT('/api/v1/advisor/commitments/{id}/approve', {
        params: { path: { id: Number(commitmentId) } },
      })
    },
    onSuccess: () => {
      toast.success('Commitment approved - sent to supervisor')
      queryClient.invalidateQueries({ queryKey: ['pending-commitments'] })
      queryClient.invalidateQueries({ queryKey: ['revision-commitments'] })
      navigate({ to: '/advisor' })
    },
    onError: () => toast.error('Failed to approve commitment'),
  })

  const rejectMutation = useMutation({
    mutationFn: async (feedback: string) => {
      await $api.PUT('/api/v1/advisor/commitments/{id}/reject', {
        params: { path: { id: Number(commitmentId) } },
        body: { feedback },
      })
    },
    onSuccess: () => {
      toast.success('Commitment rejected')
      queryClient.invalidateQueries({ queryKey: ['pending-commitments'] })
      queryClient.invalidateQueries({ queryKey: ['revision-commitments'] })
      navigate({ to: '/advisor' })
    },
    onError: () => toast.error('Failed to reject commitment'),
  })

  const revisionMutation = useMutation({
    mutationFn: async (feedback: string) => {
      await $api.PUT('/api/v1/advisor/commitments/{id}/revision', {
        params: { path: { id: Number(commitmentId) } },
        body: { feedback },
      })
    },
    onSuccess: () => {
      toast.success('Revision requested')
      queryClient.invalidateQueries({ queryKey: ['pending-commitments'] })
      queryClient.invalidateQueries({ queryKey: ['revision-commitments'] })
      navigate({ to: '/advisor' })
    },
    onError: () => toast.error('Failed to request revision'),
  })

  const handleAction = () => {
    if (action === 'approve') {
      approveMutation.mutate()
    } else if (action === 'reject') {
      rejectMutation.mutate(feedback)
    } else if (action === 'revision') {
      revisionMutation.mutate(feedback)
    }
  }

  const isPending =
    approveMutation.isPending ||
    rejectMutation.isPending ||
    revisionMutation.isPending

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

  if (isLoading) {
    return (
      <div className='space-y-4'>
        <Button variant='ghost' onClick={() => navigate({ to: '/advisor' })}>
          <ArrowLeft className='h-4 w-4 mr-2' />
          Back to Dashboard
        </Button>
        <div className='text-muted-foreground'>Loading commitment details...</div>
      </div>
    )
  }

  if (!commitment) {
    return (
      <div className='space-y-4'>
        <Button variant='ghost' onClick={() => navigate({ to: '/advisor' })}>
          <ArrowLeft className='h-4 w-4 mr-2' />
          Back to Dashboard
        </Button>
        <div className='text-muted-foreground'>Commitment not found</div>
      </div>
    )
  }

  return (
    <>
      <div className='mb-4'>
        <Button variant='ghost' onClick={() => navigate({ to: '/advisor' })}>
          <ArrowLeft className='h-4 w-4 mr-2' />
          Back to Dashboard
        </Button>
      </div>

      <div className='mb-4'>
        <p className='text-sm text-muted-foreground'>Advisor Portal</p>
        <h1 className='text-2xl font-bold tracking-tight'>
          Review Commitment
        </h1>
      </div>

      <div className='grid gap-4 lg:grid-cols-3'>
        <div className='lg:col-span-2 space-y-4'>
          <Card>
            <CardHeader>
              <CardTitle>Student Information</CardTitle>
              <CardDescription>
                Student details for this commitment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-3'>
                <div className='grid grid-cols-2 gap-3'>
                  <div>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Student Name
                    </div>
                    <div className='text-sm font-medium mt-1'>
                      {commitment.studentFirstName} {commitment.studentLastName}
                    </div>
                  </div>
                  <div>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Email
                    </div>
                    <div className='text-sm font-medium mt-1'>
                      {commitment.studentEmail}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Company Information</CardTitle>
              <CardDescription>
                Verify company details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-3'>
                <div className='grid grid-cols-2 gap-3'>
                  <div>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Company Name
                    </div>
                    <div className='text-sm font-medium mt-1'>
                      {commitment.companyName}
                    </div>
                  </div>
                  <div>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Course
                    </div>
                    <div className='mt-1'>
                      <Badge variant='secondary'>BBM425</Badge>
                      {commitment.isMultidisciplinary && (
                        <Badge variant='outline' className='ml-2'>Multidisciplinary</Badge>
                      )}
                    </div>
                  </div>
                  <div className='col-span-2'>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Company Address
                    </div>
                    <div className='text-sm font-medium mt-1'>
                      {commitment.companyAddress}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Internship Period</CardTitle>
            </CardHeader>
            <CardContent>
              <div className='grid grid-cols-2 gap-3'>
                <div>
                  <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                    Start Date
                  </div>
                  <div className='text-sm font-medium mt-1'>
                    {commitment.startDate ? format(new Date(commitment.startDate), 'dd MMM yyyy') : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                    End Date
                  </div>
                  <div className='text-sm font-medium mt-1'>
                    {commitment.endDate ? format(new Date(commitment.endDate), 'dd MMM yyyy') : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                    Status
                  </div>
                  <div className='text-sm font-medium mt-1'>
                    <Badge variant={getStatusBadgeVariant(commitment.status!)}>
                      {getStatusLabel(commitment.status!)}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Commitment Document</CardTitle>
              <CardDescription>
                Review the student's multidisciplinary commitment document
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => {
                  window.open(
                    `/api/v1/advisor/commitments/${commitment.id}/document`,
                    '_blank'
                  )
                }}
              >
                <FileText className='h-4 w-4 mr-2' />
                View Document (PDF)
              </Button>
            </CardContent>
          </Card>

          {commitment.status === 'ADVISOR_REVISION_REQUIRED' && commitment.advisorFeedback && (
            <Card>
              <CardHeader>
                <CardTitle className='text-amber-600'>Previous Feedback</CardTitle>
              </CardHeader>
              <CardContent>
                <p className='text-sm'>{commitment.advisorFeedback}</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className='space-y-4'>
          <Card>
            <CardHeader>
              <CardTitle>Your Decision</CardTitle>
              <CardDescription>
                Approve to send to supervisor, or request revision/reject
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div>
                <label className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Comments (required for reject/revision)
                </label>
                <Textarea
                  placeholder='Add comments for the student...'
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className='mt-2'
                />
              </div>

              <div className='space-y-2'>
                <Button
                  className='w-full'
                  onClick={() => {
                    setAction('approve')
                    handleAction()
                  }}
                  disabled={isPending}
                >
                  <CheckCircle2 className='h-4 w-4 mr-2' />
                  Approve & Send to Supervisor
                </Button>

                <Button
                  variant='outline'
                  className='w-full'
                  onClick={() => {
                    setAction('revision')
                    if (!feedback) {
                      toast.error('Please add comments for revision')
                      return
                    }
                    handleAction()
                  }}
                  disabled={isPending}
                >
                  <FileEdit className='h-4 w-4 mr-2' />
                  Request Revision
                </Button>

                <Button
                  variant='destructive'
                  className='w-full'
                  onClick={() => {
                    setAction('reject')
                    if (!feedback) {
                      toast.error('Please add comments for rejection')
                      return
                    }
                    handleAction()
                  }}
                  disabled={isPending}
                >
                  <XCircle className='h-4 w-4 mr-2' />
                  Reject
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className='text-sm'>Commitment Record</CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-2'>
                <div className='flex justify-between'>
                  <span className='text-xs text-muted-foreground'>
                    Commitment ID
                  </span>
                  <span className='text-xs font-mono'>
                    {commitment.id}
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-xs text-muted-foreground'>
                    Submitted
                  </span>
                  <span className='text-xs'>
                    {commitment.createdAt
                      ? format(new Date(commitment.createdAt), 'dd MMM yyyy')
                      : 'N/A'}
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-xs text-muted-foreground'>
                    Course
                  </span>
                  <span className='text-xs'>BBM425</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-xs text-muted-foreground'>
                    Multidisciplinary
                  </span>
                  <span className='text-xs'>
                    {commitment.isMultidisciplinary ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
