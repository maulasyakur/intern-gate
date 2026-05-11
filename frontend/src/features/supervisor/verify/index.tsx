import { useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, X, HelpCircle, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { supervisorApi } from '@/lib/supervisor-api'

type VerifySearch = {
  token?: string
}

type PageState = 'otp' | 'confirm' | 'submitting'

interface RegistrationDetails {
  id?: number
  studentFirstName?: string
  studentLastName?: string
  companyName?: string
  companyAddress?: string
  startDate?: string
  endDate?: string
  status?: string
}

const otpSchema = z.object({
  otp: z.string().min(6, 'Please enter the 6-digit code.').max(6),
})

type VerifyFaqItem = {
  id: string
  question: string
  answer: string
}

const verifyFaqItems: VerifyFaqItem[] = [
  {
    id: '1',
    question: 'How long is this link valid?',
    answer:
      'This verification link is valid for 72 hours (3 days) from the time the email was sent. After this period, the link will expire and you will need to contact the internship coordinator.',
  },
  {
    id: '2',
    question: 'What happens if I accept the supervision?',
    answer:
      'By accepting, you confirm that you are willing to supervise this student at your organization. The student and coordinator will be notified, and the internship status will be updated to "Active". You will later receive a second link to submit a final evaluation report.',
  },
  {
    id: '3',
    question: 'What happens if I reject the application?',
    answer:
      'If you reject the supervision, you must provide a reason. The student will be notified and the coordinator will review the rejection. You cannot undo this action once submitted.',
  },
  {
    id: '4',
    question: 'Can I edit my decision after submitting?',
    answer:
      'No, once your decision is submitted it cannot be changed. Please review all student details carefully before confirming or rejecting.',
  },
  {
    id: '5',
    question: 'Who should I contact for issues?',
    answer:
      'Contact the internship coordinator at coordinator@cs.hacettepe.edu.tr for any technical problems or questions about this verification process.',
  },
]

function VerifyFaqItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className='border-b border-border/50 last:border-0'>
      <button
        type='button'
        onClick={() => setIsOpen(!isOpen)}
        className='flex w-full items-center justify-between py-3 text-left text-sm font-medium hover:text-foreground/80'
      >
        <span>{question}</span>
        <ChevronDown
          className={`h-4 w-4 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      {isOpen && <div className='pb-3 text-sm text-muted-foreground'>{answer}</div>}
    </div>
  )
}

export function SupervisorVerify() {
  const navigate = useNavigate()
  const { token } = useSearch({ from: '/supervisor/verify/' }) as VerifySearch
  const [pageState, setPageState] = useState<PageState>('otp')
  const [details, setDetails] = useState<RegistrationDetails | null>(null)
  const [decision, setDecision] = useState<'accept' | 'reject' | null>(null)
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
  })

  const otp = form.watch('otp')

  async function onOtpSubmit(data: z.infer<typeof otpSchema>) {
    if (!token) {
      toast.error('Missing token. Please use the link provided in your email.')
      return
    }

    try {
      const { data: result, error } = await supervisorApi.POST(
        '/api/v1/supervisor/verify',
        {
          body: { token, otp: data.otp },
        }
      )

      if (error) {
        toast.error('Invalid verification code. Please try again.')
        return
      }

      setDetails(result as RegistrationDetails)
      setPageState('confirm')
    } catch {
      toast.error('Verification failed. Please try again.')
    }
  }

  async function onSubmitDecision() {
    if (!token || !decision) return

    setIsSubmitting(true)
    try {
      if (decision === 'accept') {
        const { error } = await supervisorApi.POST(
          '/api/v1/supervisor/confirm',
          {
            body: { token, otp: form.getValues('otp') },
          }
        )
        if (error) throw error
      } else {
        const { error } = await supervisorApi.POST(
          '/api/v1/supervisor/reject',
          {
            body: { token, otp: form.getValues('otp'), feedback: comment },
          }
        )
        if (error) throw error
      }

      navigate({ to: '/supervisor/verify/success' })
    } catch {
      toast.error('Failed to submit decision. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A'
    return new Date(dateStr).toLocaleDateString('en-GB')
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="container flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
              <svg
                className="h-4 w-4 text-primary-foreground"
                viewBox="0 0 18 18"
                fill="none"
              >
                <rect x="1" y="1" width="7" height="7" rx="1.5" fill="currentColor" />
                <rect
                  x="10"
                  y="1"
                  width="7"
                  height="7"
                  rx="1.5"
                  fill="currentColor"
                  opacity="0.6"
                />
                <rect
                  x="1"
                  y="10"
                  width="7"
                  height="7"
                  rx="1.5"
                  fill="currentColor"
                  opacity="0.6"
                />
                <rect
                  x="10"
                  y="10"
                  width="7"
                  height="7"
                  rx="1.5"
                  fill="currentColor"
                />
              </svg>
            </div>
            <span className="text-lg font-bold">InternGate</span>
            <span className="text-sm text-muted-foreground">
              Supervisor Portal
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="cursor-pointer hover:text-foreground">Help</span>
            <span className="cursor-pointer hover:text-foreground">Contact</span>
            <span className="cursor-pointer hover:text-foreground">
              Hacettepe.edu.tr
            </span>
          </div>
        </div>
      </div>

      {pageState === 'otp' && (
        <div className="flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-sm">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                <svg
                  className="h-6 w-6 text-primary-foreground"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0110 0v4" />
                </svg>
              </div>
              <h1 className="text-xl font-bold">Supervisor Verification</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                InternGate · Hacettepe University
              </p>
            </div>

            <Card>
              <div className="h-1 rounded-t-lg bg-red-600" />
              <CardHeader>
                <CardTitle className="text-base">Enter your verification code</CardTitle>
                <CardDescription>
                  A 6-digit code was sent to your company email. This link is valid
                  for 72 hours.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onOtpSubmit)}
                    className="grid gap-4"
                  >
                    <FormField
                      control={form.control}
                      name="otp"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold uppercase tracking-wider">
                            One-time verification code
                          </FormLabel>
                          <FormControl>
                            <InputOTP maxLength={6} {...field}>
                              <InputOTPGroup>
                                <InputOTPSlot index={0} />
                                <InputOTPSlot index={1} />
                                <InputOTPSlot index={2} />
                                <InputOTPSlot index={3} />
                                <InputOTPSlot index={4} />
                                <InputOTPSlot index={5} />
                              </InputOTPGroup>
                            </InputOTP>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={otp.length < 6}
                    >
                      Verify & Continue
                    </Button>
                  </form>
                </Form>

                {token && (
                  <div className="mt-4 rounded-md bg-muted p-3 text-xs text-muted-foreground">
                    <span className="font-medium">Token:</span>{' '}
                    <code className="font-mono">{token}</code>
                  </div>
                )}
              </CardContent>
            </Card>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              Not the right person?{' '}
              <a href="#" className="font-semibold text-blue-600">
                Contact the coordinator
              </a>
            </p>
          </div>
        </div>
      )}

      {pageState === 'confirm' && details && (
        <div className="container py-8">
          <div className="mb-4 text-sm text-muted-foreground">
            Supervisor Portal › Review Internship Application
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-bold">Confirm Internship Application</h1>
            <p className="text-muted-foreground">
              Please review the student&apos;s details carefully before accepting or
              rejecting this internship application.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-7">
            <div className="space-y-6 lg:col-span-4">
              <Card>
                <CardHeader>
                  <CardTitle>Student Information</CardTitle>
                  <CardDescription>
                    Details of the internship application
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-purple-100 text-xl font-bold text-purple-600 dark:bg-purple-950">
                      {details.studentFirstName?.[0]}
                      {details.studentLastName?.[0]}
                    </div>
                    <div>
                      <div className="text-lg font-semibold">
                        {details.studentFirstName} {details.studentLastName}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {details.companyName}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted p-4">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Company
                      </div>
                      <div className="text-sm font-medium">
                        {details.companyName}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Address
                      </div>
                      <div className="text-sm font-medium">
                        {details.companyAddress}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Internship Dates
                    </div>
                    <div className="flex gap-4">
                      <div className="flex-1 rounded-lg border p-3">
                        <div className="text-xs text-muted-foreground">
                          Start Date
                        </div>
                        <div className="text-sm font-medium">
                          {formatDate(details.startDate)}
                        </div>
                      </div>
                      <div className="flex-1 rounded-lg border p-3">
                        <div className="text-xs text-muted-foreground">
                          End Date
                        </div>
                        <div className="text-sm font-medium">
                          {formatDate(details.endDate)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950">
                    <div className="text-sm font-medium text-red-700 dark:text-red-300">
                      Proposed Internship Period
                    </div>
                    <div className="mt-1 grid grid-cols-2 gap-2 text-xs text-red-600 dark:text-red-400">
                      <div>
                        <span className="font-medium">Start:</span>{' '}
                        {formatDate(details.startDate)}
                      </div>
                      <div>
                        <span className="font-medium">End:</span>{' '}
                        {formatDate(details.endDate)}
                      </div>
                      <div>
                        <span className="font-medium">Status:</span>{' '}
                        {details.status}
                      </div>
                      <div>
                        <span className="font-medium">Application:</span>{' '}
                        Awaiting Your Response
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Your Decision</CardTitle>
                  <CardDescription>
                    Accept or reject the internship supervision commitment
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950">
                    <div className="text-sm font-medium text-red-700 dark:text-red-300">
                      Important Notice
                    </div>
                    <div className="mt-1 text-xs text-red-600 dark:text-red-400">
                      Your decision will be sent directly to the student and the
                      internship coordinator. A rejection{' '}
                      <strong>must</strong> include a written reason.
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="text-sm font-medium">
                      Please select your decision
                    </div>
                    <Button
                      className={`w-full justify-center gap-2 ${
                        decision === 'accept'
                          ? ''
                          : 'bg-green-600 hover:bg-green-700'
                      }`}
                      onClick={() => setDecision('accept')}
                    >
                      <Check className="h-4 w-4" />
                      Accept Supervision
                    </Button>
                    <Button
                      variant="outline"
                      className={`w-full justify-center gap-2 ${
                        decision === 'reject'
                          ? 'border-red-600 text-red-600 hover:bg-red-50'
                          : ''
                      }`}
                      onClick={() => setDecision('reject')}
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </Button>
                  </div>

                  {decision === 'reject' && (
                    <div className="space-y-2">
                      <div className="text-sm font-medium">
                        Reason for rejection (Required)
                      </div>
                      <Textarea
                        placeholder="Please provide a reason for rejection..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      />
                    </div>
                  )}

                  <Button
                    className="w-full"
                    disabled={
                      !decision ||
                      (decision === 'reject' && !comment) ||
                      isSubmitting
                    }
                    onClick={onSubmitDecision}
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Decision'}
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6 lg:col-span-3">
              <Card>
                <CardHeader>
                  <CardTitle>Application Record</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Token</span>
                    <code className="font-mono text-xs">{token}</code>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <span>{details.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Company Email</span>
                    <span className="text-xs">{details.companyName}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
                <CardHeader>
                  <CardTitle className="text-red-700 dark:text-red-300">
                    Important
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-red-600 dark:text-red-400">
                    Your decision will be sent directly to the student and the
                    internship coordinator. A rejection{' '}
                    <strong>must</strong> include a written reason.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className='pb-2'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                      <HelpCircle className='h-4 w-4 text-purple-600' />
                    </div>
                    <div>
                      <CardTitle className='text-sm'>Help & FAQ</CardTitle>
                      <CardDescription>Common questions about the verification process</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {verifyFaqItems.map((item) => (
                    <VerifyFaqItem key={item.id} question={item.question} answer={item.answer} />
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
