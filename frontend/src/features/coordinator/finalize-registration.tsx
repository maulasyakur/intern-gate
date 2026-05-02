import { useState } from 'react'
import { ArrowLeft, CheckCircle2, XCircle, FileText } from 'lucide-react'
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
import { Route } from '@/routes/_authenticated/coordinator/finalize-registration/$internshipId'
import type { FinalizationResponseDTO, FinalizationRequestDTO } from './hooks-finalize'
import { format } from 'date-fns'

function getRatingLabel(value: number | undefined): string {
  const labels = ['', 'Poor', 'Needs Improvement', 'Satisfactory', 'Good', 'Excellent']
  return value && value >= 1 && value <= 5 ? labels[value] : 'N/A'
}

function boolToYesNo(value: boolean | undefined): string {
  return value ? 'Yes' : 'No'
}

export function FinalizeRegistration() {
  const { internshipId } = Route.useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [feedback, setFeedback] = useState('')

  const { data: evaluatedRegistrations, isLoading: isEvaluatedLoading } = useQuery({
    queryKey: ['evaluated-registrations'],
    queryFn: async () => {
      const { data } = await $api.GET('/api/v1/registrations/evaluated')
      return data ?? []
    },
  })

  const { data: documents, isLoading: isDocumentsLoading } = useQuery({
    queryKey: ['registration-documents', Number(internshipId)],
    queryFn: async () => {
      const { data } = await $api.GET('/api/v1/registrations/{id}/documents', {
        params: { path: { id: Number(internshipId) } },
      })
      return data
    },
    enabled: !!internshipId,
  })

  const finalizeMutation = useMutation({
    mutationFn: async (body: FinalizationRequestDTO) => {
      await $api.PUT('/api/v1/registrations/{id}/finalize', {
        params: { path: { id: Number(internshipId) } },
        body,
      })
    },
    onSuccess: () => {
      toast.success('Internship finalized successfully')
      queryClient.invalidateQueries({ queryKey: ['evaluated-registrations'] })
      queryClient.invalidateQueries({ queryKey: ['pending-registrations'] })
      navigate({ to: '/coordinator' })
    },
    onError: () => toast.error('Failed to finalize internship'),
  })

  const isLoading = isEvaluatedLoading || isDocumentsLoading

  const registration = evaluatedRegistrations?.find(
    (r: FinalizationResponseDTO) => r.registrationId === Number(internshipId)
  )

  const isPending = finalizeMutation.isPending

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

  if (!registration && !isLoading) {
    return (
      <div className='space-y-4'>
        <Button variant='ghost' onClick={() => navigate({ to: '/coordinator' })}>
          <ArrowLeft className='h-4 w-4 mr-2' />
          Back to Dashboard
        </Button>
        <div className='text-muted-foreground'>Registration not found or not evaluated yet</div>
      </div>
    )
  }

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
          Finalize Internship
        </h1>
      </div>

      {documents?.deadlineWarning && (
        <div className='mb-4'>
          <Badge variant='destructive'>
            Deadline Warning: Evaluation submitted more than 3 days ago
          </Badge>
        </div>
      )}

      <div className='grid gap-4 lg:grid-cols-3'>
        <div className='lg:col-span-2 space-y-4'>
          <Card>
            <CardHeader>
              <CardTitle>Student Information</CardTitle>
              <CardDescription>
                Student details for this internship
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
                      {documents?.studentFirstName} {documents?.studentLastName}
                    </div>
                  </div>
                  <div>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Email
                    </div>
                    <div className='text-sm font-medium mt-1'>
                      {documents?.studentEmail}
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
                Company details for this internship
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
                      {documents?.companyName}
                    </div>
                  </div>
                  <div>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Course
                    </div>
                    <div className='mt-1'>
                      <Badge variant='secondary'>{documents?.internshipType}</Badge>
                    </div>
                  </div>
                  <div className='col-span-2'>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Company Address
                    </div>
                    <div className='text-sm font-medium mt-1'>
                      {documents?.companyAddress}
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
                    {documents?.startDate
                      ? format(new Date(documents.startDate), 'dd MMM yyyy')
                      : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                    End Date
                  </div>
                  <div className='text-sm font-medium mt-1'>
                    {documents?.endDate
                      ? format(new Date(documents.endDate), 'dd MMM yyyy')
                      : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                    Status
                  </div>
                  <div className='text-sm font-medium mt-1 text-amber-600'>
                    {documents?.status}
                  </div>
                </div>
                <div>
                  <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                    Evaluation Submitted
                  </div>
                  <div className='text-sm font-medium mt-1'>
                    {documents?.evaluationSubmittedAt
                      ? format(new Date(documents.evaluationSubmittedAt), 'dd MMM yyyy')
                      : 'N/A'}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Report Document</CardTitle>
              <CardDescription>
                View the student's internship report
              </CardDescription>
            </CardHeader>
            <CardContent>
              {documents?.reportFileName ? (
                <div className='space-y-3'>
                  <div>
                    <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                      Report File
                    </div>
                    <div className='text-sm font-medium mt-1'>
                      {documents.reportFileName}
                    </div>
                  </div>
                  <Button
                    onClick={async () => {
                      const { data } = await $api.GET(
                        '/api/v1/registrations/{id}/report-document',
                        { params: { path: { id: documents.registrationId! } }, parseAs: 'blob' }
                      )
                      if (data) {
                        const url = URL.createObjectURL(data as Blob)
                        window.open(url, '_blank')
                      }
                    }}
                  >
                    <FileText className='h-4 w-4 mr-2' />
                    View Report (PDF)
                  </Button>
                </div>
              ) : (
                <div className='text-sm text-muted-foreground'>No report submitted yet</div>
              )}
            </CardContent>
          </Card>

          {documents?.evaluationId && (
            <Card>
              <CardHeader>
                <CardTitle>Supervisor Evaluation</CardTitle>
                <CardDescription>
                  Evaluation submitted by the company supervisor
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <div>
                  <h4 className='text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3'>
                    Section A: General Behavior
                  </h4>
                  <div className='grid grid-cols-2 gap-3'>
                    <div>
                      <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Discipline
                      </div>
                      <div className='text-sm font-medium mt-1'>
                        {getRatingLabel(documents.discipline)} ({documents.discipline})
                      </div>
                    </div>
                    <div>
                      <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Work Effort
                      </div>
                      <div className='text-sm font-medium mt-1'>
                        {getRatingLabel(documents.workEffort)} ({documents.workEffort})
                      </div>
                    </div>
                    <div>
                      <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Relations
                      </div>
                      <div className='text-sm font-medium mt-1'>
                        {getRatingLabel(documents.relations)} ({documents.relations})
                      </div>
                    </div>
                    <div className='col-span-2'>
                      <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Attendance Note
                      </div>
                      <div className='text-sm font-medium mt-1'>
                        {documents.attendanceNote || 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className='text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3'>
                    Section B: Performance
                  </h4>
                  <div className='grid grid-cols-2 gap-3'>
                    <div>
                      <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Comprehension
                      </div>
                      <div className='text-sm font-medium mt-1'>
                        {getRatingLabel(documents.comprehension)} ({documents.comprehension})
                      </div>
                    </div>
                    <div>
                      <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Completion Speed
                      </div>
                      <div className='text-sm font-medium mt-1'>
                        {getRatingLabel(documents.completionSpeed)} ({documents.completionSpeed})
                      </div>
                    </div>
                    <div>
                      <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Team Work
                      </div>
                      <div className='text-sm font-medium mt-1'>
                        {getRatingLabel(documents.teamWork)} ({documents.teamWork})
                      </div>
                    </div>
                    <div>
                      <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Programming Level
                      </div>
                      <div className='text-sm font-medium mt-1'>
                        {getRatingLabel(documents.programmingLevel)} ({documents.programmingLevel})
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className='text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3'>
                    Section C: Results
                  </h4>
                  <div className='grid grid-cols-2 gap-3'>
                    <div>
                      <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Engineering Requirement Met
                      </div>
                      <div className='text-sm font-medium mt-1'>
                        {boolToYesNo(documents.engineeringRequirementMet)}
                      </div>
                    </div>
                    <div>
                      <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Supervisor Major
                      </div>
                      <div className='text-sm font-medium mt-1'>
                        {documents.supervisorMajor || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Final Grade
                      </div>
                      <div className='text-sm font-medium mt-1'>
                        {documents.finalGrade ?? 'N/A'}
                      </div>
                    </div>
                    <div>
                      <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Successful
                      </div>
                      <div className='text-sm font-medium mt-1'>
                        {boolToYesNo(documents.successful)}
                      </div>
                    </div>
                    <div className='col-span-2'>
                      <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Digital Signature
                      </div>
                      <div className='text-sm font-medium mt-1'>
                        {documents.digitalSignature ? (
                          <Badge variant='outline'>Signed</Badge>
                        ) : (
                          'Not signed'
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className='space-y-4'>
          <Card>
            <CardHeader>
              <CardTitle>Your Decision</CardTitle>
              <CardDescription>
                Set the final outcome for this internship
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div>
                <label className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Feedback (required for unsuccessful)
                </label>
                <Textarea
                  placeholder='Add feedback for the student...'
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className='mt-2'
                />
              </div>

              <div className='space-y-2'>
                <Button
                  className='w-full'
                  onClick={() => {
                    finalizeMutation.mutate({
                      outcome: 'SUCCESSFUL',
                      feedback: feedback || undefined,
                    })
                  }}
                  disabled={isPending}
                >
                  <CheckCircle2 className='h-4 w-4 mr-2' />
                  Finalize as Successful
                </Button>

                <Button
                  variant='destructive'
                  className='w-full'
                  onClick={() => {
                    if (!feedback) {
                      toast.error('Please add feedback for unsuccessful finalization')
                      return
                    }
                    finalizeMutation.mutate({
                      outcome: 'UNSUCCESSFUL',
                      feedback,
                    })
                  }}
                  disabled={isPending}
                >
                  <XCircle className='h-4 w-4 mr-2' />
                  Finalize as Unsuccessful
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className='text-sm'>Registration Record</CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-2'>
                <div className='flex justify-between'>
                  <span className='text-xs text-muted-foreground'>
                    Registration ID
                  </span>
                  <span className='text-xs font-mono'>
                    {documents?.registrationId}
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-xs text-muted-foreground'>
                    Submitted
                  </span>
                  <span className='text-xs'>
                    {documents?.evaluationSubmittedAt
                      ? format(new Date(documents.evaluationSubmittedAt), 'dd MMM yyyy')
                      : 'N/A'}
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-xs text-muted-foreground'>
                    Course
                  </span>
                  <span className='text-xs'>{documents?.internshipType}</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-xs text-muted-foreground'>
                    Final Grade
                  </span>
                  <span className='text-xs'>{documents?.finalGrade ?? 'N/A'}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
