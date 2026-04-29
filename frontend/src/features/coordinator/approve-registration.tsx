import { useState } from 'react'
import { ArrowLeft, CheckCircle2, XCircle, FileEdit } from 'lucide-react'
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
import { mapRegistrationToDisplay } from './index'
import { Route } from '@/routes/_authenticated/coordinator/approve-registration/$internshipId'

export function ApproveRegistration() {
  const { internshipId } = Route.useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [feedback, setFeedback] = useState('')
  const [action, setAction] = useState<'approve' | 'reject' | 'revision' | null>(
    null
  )

  const { data: registrations, isLoading } = useQuery({
    queryKey: ['pending-registrations'],
    queryFn: async () => {
      const { data } = await $api.GET('/api/v1/registrations/pending')
      return data ?? []
    },
  })

  const registration = registrations?.find((r) => r.id === Number(internshipId))

  const approveMutation = useMutation({
    mutationFn: async () => {
      await $api.PUT('/api/v1/registrations/{id}/approve', {
        params: { path: { id: Number(internshipId) } },
      })
    },
    onSuccess: () => {
      toast.success('Registration approved - token sent to supervisor')
      queryClient.invalidateQueries({ queryKey: ['pending-registrations'] })
      navigate({ to: '/coordinator' })
    },
    onError: () => toast.error('Failed to approve registration'),
  })

  const rejectMutation = useMutation({
    mutationFn: async (feedback: string) => {
      await $api.PUT('/api/v1/registrations/{id}/reject', {
        params: { path: { id: Number(internshipId) } },
        body: { status: 'REJECTED', feedback },
      })
    },
    onSuccess: () => {
      toast.success('Registration rejected')
      queryClient.invalidateQueries({ queryKey: ['pending-registrations'] })
      navigate({ to: '/coordinator' })
    },
    onError: () => toast.error('Failed to reject registration'),
  })

  const revisionMutation = useMutation({
    mutationFn: async (feedback: string) => {
      await $api.PUT('/api/v1/registrations/{id}/revision', {
        params: { path: { id: Number(internshipId) } },
        body: { status: 'REVISION_REQUIRED', feedback },
      })
    },
    onSuccess: () => {
      toast.success('Revision requested')
      queryClient.invalidateQueries({ queryKey: ['pending-registrations'] })
      navigate({ to: '/coordinator' })
    },
    onError: () => toast.error('Failed to request revision'),
  })

  if (isLoading) {
    return (
      <div className='space-y-4'>
        <Button variant='ghost' onClick={() => navigate({ to: '/coordinator' })}>
          <ArrowLeft className='h-4 w-4 mr-2' />
          Back to Dashboard
        </Button>
        <div className='text-muted-foreground'>Loading registration details...</div>
      </div>
    )
  }

  if (!registration) {
    return (
      <div className='space-y-4'>
        <Button variant='ghost' onClick={() => navigate({ to: '/coordinator' })}>
          <ArrowLeft className='h-4 w-4 mr-2' />
          Back to Dashboard
        </Button>
        <div className='text-muted-foreground'>Registration not found</div>
      </div>
    )
  }

  const display = mapRegistrationToDisplay(registration)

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

  return (
    <>
      <div className='mb-4'>
        <Button variant='ghost' onClick={() => navigate({ to: '/coordinator' })}>
          <ArrowLeft className='h-4 w-4 mr-2' />
          Back to Dashboard
        </Button>
      </div>

      <div className='mb-4'>
        <p className='text-sm text-muted-foreground'>Coordinator Portal</p>
        <h1 className='text-2xl font-bold tracking-tight'>
          Review Registration
        </h1>
      </div>

      <div className='grid gap-4 lg:grid-cols-3'>
        <div className='lg:col-span-2 space-y-4'>
          {/* Student Info Card */}
          <Card>
            <CardHeader>
              <CardTitle>Student Information</CardTitle>
              <CardDescription>
                Academic and personal details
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
                      {display.studentName}
                    </div>
                  </div>
                  <div>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Student ID
                    </div>
                    <div className='text-sm font-medium mt-1'>
                      {display.studentId}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Company Info Card */}
          <Card>
            <CardHeader>
              <CardTitle>Company Information</CardTitle>
              <CardDescription>
                Verify company legitimacy before approving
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
                      {registration.companyName}
                    </div>
                  </div>
                  <div>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Course
                    </div>
                    <div className='mt-1'>
                      <Badge variant='secondary'>
                        {registration.internshipType}
                      </Badge>
                    </div>
                  </div>
                  <div className='col-span-2'>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Company Address
                    </div>
                    <div className='text-sm font-medium mt-1'>
                      {registration.companyAddress}
                    </div>
                  </div>
                  <div className='col-span-2'>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Supervisor Email
                    </div>
                    <div className='text-sm font-medium mt-1'>
                      {registration.supervisorEmail}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Internship Period Card */}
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
                    {registration.startDate}
                  </div>
                </div>
                <div>
                  <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                    End Date
                  </div>
                  <div className='text-sm font-medium mt-1'>
                    {registration.endDate}
                  </div>
                </div>
                <div>
                  <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                    Duration
                  </div>
                  <div className='text-sm font-medium mt-1 text-green-600'>
                    {display.duration} ✓
                  </div>
                </div>
                <div>
                  <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                    Status
                  </div>
                  <div className='text-sm font-medium mt-1 text-amber-600'>
                    {registration.status}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Sidebar */}
        <div className='space-y-4'>
          <Card>
            <CardHeader>
              <CardTitle>Your Decision</CardTitle>
              <CardDescription>
                Approve to send token to supervisor, or reject/revision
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
                  Approve & Send Token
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
              <CardTitle className='text-sm'>Application Record</CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-2'>
                <div className='flex justify-between'>
                  <span className='text-xs text-muted-foreground'>
                    Registration ID
                  </span>
                  <span className='text-xs font-mono'>
                    {display.studentId}
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-xs text-muted-foreground'>
                    Submitted
                  </span>
                  <span className='text-xs'>{display.submittedDate}</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-xs text-muted-foreground'>
                    Course
                  </span>
                  <span className='text-xs'>{display.course}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
