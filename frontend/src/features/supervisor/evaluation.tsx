import { useState, useEffect } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, FileText, Upload, Loader2 } from 'lucide-react'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { toast } from 'sonner'
import { supervisorApi } from '@/lib/supervisor-api'

type EvaluateSearch = {
  token?: string
}

type PageState = 'validate' | 'otp' | 'evaluation' | 'submitting'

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

const ratingOptions = [
  { label: 'Excellent', value: 5 },
  { label: 'Good', value: 4 },
  { label: 'Satisfactory', value: 3 },
  { label: 'Needs Improvement', value: 2 },
  { label: 'Poor', value: 1 },
]

const evaluationSchema = z.object({
  // Section A: General Behavior (1-5)
  discipline: z.number().min(1).max(5),
  workEffort: z.number().min(1).max(5),
  relations: z.number().min(1).max(5),
  attendanceNote: z.string().optional(),

  // Section B: Performance (1-5)
  comprehension: z.number().min(1).max(5),
  completionSpeed: z.number().min(1).max(5),
  teamWork: z.number().min(1).max(5),
  programmingLevel: z.number().min(1).max(5),

  // Section C: Engineering Requirement & Results
  engineeringRequirementMet: z.boolean().refine((val) => val === true, {
    message: 'You must confirm that engineering background is required',
  }),
  supervisorMajor: z.string().min(1, 'Major is required'),
  finalGrade: z.number().min(0).max(100),
  isSuccessful: z.boolean(),
  digitalSignature: z.string().min(1, 'Digital signature is required'),
})

type EvaluationFormData = z.infer<typeof evaluationSchema>

function StepTracker({
  steps,
}: {
  steps: { label: string; status: 'done' | 'active' | 'pending' }[]
}) {
  return (
    <div className='mb-4 flex items-center rounded-lg border bg-background p-3'>
      {steps.map((step, index) => (
        <div key={index} className='flex flex-1 items-center'>
          <div
            className={`flex items-center gap-2 ${
              step.status === 'done'
                ? 'text-green-600'
                : step.status === 'active'
                  ? 'text-red-600'
                  : 'text-muted-foreground'
            }`}
          >
            <div
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                step.status === 'done'
                  ? 'bg-green-600 text-white'
                  : step.status === 'active'
                    ? 'bg-red-600 text-white'
                    : 'bg-border text-muted-foreground'
              }`}
            >
              {step.status === 'done' ? (
                <Check className='h-3 w-3' />
              ) : (
                index + 1
              )}
            </div>
            <span className='text-xs font-medium'>{step.label}</span>
          </div>
          {index < steps.length - 1 && (
            <div
              className={`ml-2 h-px flex-1 ${
                step.status === 'done' ? 'bg-green-600' : 'bg-border'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  )
}

function RatingGroup({
  name,
  label,
  control,
}: {
  name: keyof EvaluationFormData
  label: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any
}) {
  return (
    <FormField
      control={control}
      name={name as any}
      render={({ field }) => (
        <FormItem className='space-y-2'>
          <FormLabel className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
            {label}
          </FormLabel>
          <FormControl>
            <RadioGroup
              onValueChange={(val) => field.onChange(parseInt(val))}
              value={field.value?.toString()}
              className='flex flex-wrap gap-2'
            >
              {ratingOptions.map((option) => (
                <div
                  key={option.value}
                  className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-all ${
                    field.value === option.value
                      ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-950'
                      : 'border-border hover:border-purple-300'
                  }`}
                >
                  <RadioGroupItem
                    value={option.value.toString()}
                    id={`${name}-${option.value}`}
                  />
                  <Label htmlFor={`${name}-${option.value}`} className='cursor-pointer'>
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export function SupervisorEvaluation() {
  const navigate = useNavigate()
  const { token } = useSearch({ from: '/supervisor/evaluate/' }) as EvaluateSearch
  const [pageState, setPageState] = useState<PageState>('validate')
  const [details, setDetails] = useState<RegistrationDetails | null>(null)
  const [otp, setOtp] = useState('')
  const [signatureDataUrl, setSignatureDataUrl] = useState<string>('')

  const form = useForm<EvaluationFormData>({
    resolver: zodResolver(evaluationSchema),
    defaultValues: {
      discipline: undefined,
      workEffort: undefined,
      relations: undefined,
      attendanceNote: '',
      comprehension: undefined,
      completionSpeed: undefined,
      teamWork: undefined,
      programmingLevel: undefined,
      engineeringRequirementMet: false,
      supervisorMajor: '',
      finalGrade: undefined,
      isSuccessful: true,
      digitalSignature: '',
    },
  })

  // Validate token on mount
  useEffect(() => {
    if (!token) {
      toast.error('Missing token. Please use the link provided in your email.')
      return
    }

    async function validateToken() {
      try {
        const { response } = await supervisorApi.GET(
          '/api/v1/supervisor/evaluation/validate',
          { params: { query: { token } } }
        )

        if (response.status === 404) {
          toast.error('Invalid token. Please check your email link.')
          return
        }

        if (response.status === 410) {
          toast.error('This evaluation link has expired.')
          return
        }

        if (response.ok) {
          setPageState('otp')
        }
      } catch {
        toast.error('Failed to validate token. Please try again.')
      }
    }

    validateToken()
  }, [token])

  async function onOtpSubmit() {
    if (!token || otp.length < 6) return

    try {
      const { data, error } = await supervisorApi.POST(
        '/api/v1/supervisor/evaluation/verify',
        {
          body: { token, otp },
        }
      )

      if (error) {
        toast.error('Invalid verification code. Please try again.')
        return
      }

      setDetails(data as unknown as RegistrationDetails)
      setPageState('evaluation')
    } catch {
      toast.error('Verification failed. Please try again.')
    }
  }

  async function onSubmitEvaluation(data: EvaluationFormData) {
    if (!token) return

    setPageState('submitting')
    try {
      const { error } = await supervisorApi.POST(
        '/api/v1/supervisor/evaluation/submit',
        {
          body: {
            token,
            otp,
            discipline: data.discipline,
            workEffort: data.workEffort,
            relations: data.relations,
            attendanceNote: data.attendanceNote || '',
            comprehension: data.comprehension,
            completionSpeed: data.completionSpeed,
            teamWork: data.teamWork,
            programmingLevel: data.programmingLevel,
            engineeringRequirementMet: data.engineeringRequirementMet,
            supervisorMajor: data.supervisorMajor,
            finalGrade: data.finalGrade,
            isSuccessful: data.isSuccessful,
            digitalSignature: data.digitalSignature,
          },
        }
      )

      if (error) {
        toast.error('Failed to submit evaluation.')
        setPageState('evaluation')
        return
      }

      navigate({ to: '/supervisor/evaluate/success' })
    } catch {
      toast.error('Failed to submit evaluation. Please try again.')
      setPageState('evaluation')
    }
  }

  function handleSignatureCapture() {
    // Simple base64 signature capture
    // In production, you'd use a canvas signature pad component
    const name = prompt('Enter your full name as digital signature:')
    if (name) {
      // Create a simple base64 encoded signature
      const canvas = document.createElement('canvas')
      canvas.width = 400
      canvas.height = 100
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.fillStyle = 'white'
        ctx.fillRect(0, 0, 400, 100)
        ctx.fillStyle = 'black'
        ctx.font = '24px cursive'
        ctx.fillText(name, 20, 60)
        const dataUrl = canvas.toDataURL('image/png')
        setSignatureDataUrl(dataUrl)
        form.setValue('digitalSignature', dataUrl)
      }
    }
  }

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A'
    return new Date(dateStr).toLocaleDateString('en-GB')
  }

  const steps = [
    { label: 'Internship Result Doc', status: 'done' as const },
    { label: 'Report Evaluation', status: 'active' as const },
    { label: 'Submitted', status: 'pending' as const },
  ]

  return (
    <div className='min-h-screen bg-background'>
      <div className='bg-primary px-4 py-2'>
        <div className='container flex items-center gap-3'>
          <span className='text-xs text-primary-foreground/70'>
            Evaluation access token:
          </span>
          <span className='rounded bg-primary-foreground/20 px-2 py-0.5 font-mono text-xs text-primary-foreground'>
            {token ? `${token.substring(0, 16)}...` : 'Invalid'}
          </span>
        </div>
      </div>

      <div className='container py-8'>
        {pageState === 'validate' && (
          <div className='flex items-center justify-center py-12'>
            <Loader2 className='h-8 w-8 animate-spin text-primary' />
          </div>
        )}

        {pageState === 'otp' && (
          <div className='flex items-center justify-center px-4 py-12'>
            <div className='w-full max-w-sm'>
              <div className='mb-6 text-center'>
                <div className='mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary'>
                  <FileText className='h-6 w-6 text-primary-foreground' />
                </div>
                <h1 className='text-xl font-bold'>Evaluation Verification</h1>
                <p className='mt-1 text-sm text-muted-foreground'>
                  InternGate · Hacettepe University
                </p>
              </div>

              <Card>
                <div className='h-1 rounded-t-lg bg-red-600' />
                <CardHeader>
                  <CardTitle className='text-base'>Enter verification code</CardTitle>
                  <CardHeader className='text-sm text-muted-foreground'>
                    A 6-digit code was sent to your company email.
                  </CardHeader>
                </CardHeader>
                <CardContent>
                  <div className='grid gap-4'>
                    <div className='space-y-2'>
                      <Label className='text-xs font-semibold uppercase tracking-wider'>
                        One-time verification code
                      </Label>
                      <InputOTP
                        maxLength={6}
                        value={otp}
                        onChange={(value) => setOtp(value)}
                      >
                        <InputOTPGroup>
                          <InputOTPSlot index={0} />
                          <InputOTPSlot index={1} />
                          <InputOTPSlot index={2} />
                          <InputOTPSlot index={3} />
                          <InputOTPSlot index={4} />
                          <InputOTPSlot index={5} />
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                    <Button
                      className='w-full'
                      disabled={otp.length < 6}
                      onClick={onOtpSubmit}
                    >
                      Verify & Continue
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {pageState === 'evaluation' && details && (
          <>
            <div className='mb-4 flex items-center justify-between'>
              <div>
                <p className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Post-Internship Evaluation
                </p>
                <h1 className='text-xl font-bold'>Evaluation Documents</h1>
              </div>
            </div>

            <StepTracker steps={steps} />

            <div className='mb-4 flex items-center gap-4 rounded-lg bg-primary p-4'>
              <div className='flex h-12 w-12 items-center justify-center rounded-full bg-primary-foreground/20 text-xl font-bold text-primary-foreground'>
                {details.studentFirstName?.[0]}
                {details.studentLastName?.[0]}
              </div>
              <div>
                <div className='font-semibold text-primary-foreground'>
                  {details.studentFirstName} {details.studentLastName}
                </div>
                <div className='text-sm text-primary-foreground/70'>
                  {details.companyName}
                </div>
              </div>
            </div>

            <div className='mb-4 grid grid-cols-4 gap-3'>
              <div className='rounded-lg border bg-background p-3'>
                <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Company
                </div>
                <div className='text-sm font-medium'>{details.companyName}</div>
              </div>
              <div className='rounded-lg border bg-background p-3'>
                <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Start Date
                </div>
                <div className='text-sm font-medium'>
                  {formatDate(details.startDate)}
                </div>
              </div>
              <div className='rounded-lg border bg-background p-3'>
                <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  End Date
                </div>
                <div className='text-sm font-medium'>
                  {formatDate(details.endDate)}
                </div>
              </div>
              <div className='rounded-lg border bg-background p-3'>
                <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Status
                </div>
                <div className='text-sm font-medium'>{details.status}</div>
              </div>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmitEvaluation)}
                className='space-y-6'
              >
                <div className='grid grid-cols-2 gap-4'>
                  {/* Card 1: Section A & B - Evaluation */}
                  <Card>
                    <CardHeader className='border-b bg-purple-50 dark:bg-purple-950 pb-4'>
                      <div className='flex items-center gap-3'>
                        <div className='flex h-8 w-8 items-center justify-center rounded-full bg-purple-600'>
                          <FileText className='h-4 w-4 text-white' />
                        </div>
                        <div>
                          <CardTitle className='text-sm'>
                            Internship Evaluation
                          </CardTitle>
                          <p className='text-xs text-muted-foreground'>
                            Student performance assessment
                          </p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className='space-y-6 pt-4'>
                      <div>
                        <h3 className='mb-3 text-sm font-semibold'>
                          Section A: General Behavior
                        </h3>
                        <div className='space-y-4'>
                          <RatingGroup
                            name='discipline'
                            label='Discipline'
                            control={form.control}
                          />
                          <RatingGroup
                            name='workEffort'
                            label='Work Effort'
                            control={form.control}
                          />
                          <RatingGroup
                            name='relations'
                            label='Relations with Colleagues'
                            control={form.control}
                          />
                        </div>
                      </div>

                      <div>
                        <h3 className='mb-3 text-sm font-semibold'>
                          Section B: Performance
                        </h3>
                        <div className='space-y-4'>
                          <RatingGroup
                            name='comprehension'
                            label='Comprehension'
                            control={form.control}
                          />
                          <RatingGroup
                            name='completionSpeed'
                            label='Completion Speed'
                            control={form.control}
                          />
                          <RatingGroup
                            name='teamWork'
                            label='Teamwork'
                            control={form.control}
                          />
                          <RatingGroup
                            name='programmingLevel'
                            label='Programming Level'
                            control={form.control}
                          />
                        </div>
                      </div>

                      <FormField
                        control={form.control}
                        name='attendanceNote'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                              Attendance Notes
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder='Add any notes about attendance...'
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>

                  {/* Card 2: Section C - Results */}
                  <Card>
                    <CardHeader className='border-b bg-blue-50 dark:bg-blue-950 pb-4'>
                      <div className='flex items-center gap-3'>
                        <div className='flex h-8 w-8 items-center justify-center rounded-full bg-blue-600'>
                          <FileText className='h-4 w-4 text-white' />
                        </div>
                        <div>
                          <CardTitle className='text-sm'>
                            Results & Conclusion
                          </CardTitle>
                          <p className='text-xs text-muted-foreground'>
                            Final evaluation and grade
                          </p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className='space-y-4 pt-4'>
                      <div className='rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-950'>
                        <p className='text-sm text-blue-700 dark:text-blue-300'>
                          <span className='font-semibold'>Declaration:</span> I
                          confirm that the student named above has completed their
                          internship at our institution for the specified duration.
                        </p>
                      </div>

                      <FormField
                        control={form.control}
                        name='supervisorMajor'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Your Major/Title</FormLabel>
                            <FormControl>
                              <Input
                                placeholder='e.g., Computer Engineer'
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name='engineeringRequirementMet'
                        render={({ field }) => (
                          <FormItem className='space-y-2'>
                            <FormLabel className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                              Engineering Background Required
                            </FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={(val) =>
                                  field.onChange(val === 'true')
                                }
                                value={field.value?.toString()}
                                className='flex gap-4'
                              >
                                <div className='flex items-center gap-2'>
                                  <RadioGroupItem value='true' id='eng-yes' />
                                  <Label htmlFor='eng-yes'>Yes</Label>
                                </div>
                                <div className='flex items-center gap-2'>
                                  <RadioGroupItem value='false' id='eng-no' />
                                  <Label htmlFor='eng-no'>No</Label>
                                </div>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name='finalGrade'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Final Grade (out of 100)</FormLabel>
                            <FormControl>
                              <div className='flex items-center gap-2'>
                                <Input
                                  type='number'
                                  className='w-20 text-center text-lg font-bold'
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(parseInt(e.target.value) || 0)
                                  }
                                />
                                <span className='text-muted-foreground'>/100</span>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name='isSuccessful'
                        render={({ field }) => (
                          <FormItem className='space-y-2'>
                            <FormLabel className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                              Internship Result
                            </FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={(val) =>
                                  field.onChange(val === 'true')
                                }
                                value={field.value?.toString()}
                                className='flex gap-4'
                              >
                                <div className='flex items-center gap-2'>
                                  <RadioGroupItem
                                    value='true'
                                    id='success-yes'
                                  />
                                  <Label htmlFor='success-yes'>Successful</Label>
                                </div>
                                <div className='flex items-center gap-2'>
                                  <RadioGroupItem
                                    value='false'
                                    id='success-no'
                                  />
                                  <Label htmlFor='success-no'>
                                    Unsuccessful
                                  </Label>
                                </div>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name='digitalSignature'
                        render={({ field: _field }) => (
                          <FormItem>
                            <FormLabel>Digital Signature</FormLabel>
                            <FormControl>
                              <div
                                onClick={handleSignatureCapture}
                                className='flex h-16 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-border hover:border-purple-400 bg-muted/50 transition-colors'
                              >
                                {signatureDataUrl ? (
                                  <img
                                    src={signatureDataUrl}
                                    alt='Signature'
                                    className='h-full object-contain'
                                  />
                                ) : (
                                  <span className='flex items-center gap-2 text-sm text-muted-foreground'>
                                    <Upload className='h-4 w-4' />
                                    Click to apply digital signature
                                  </span>
                                )}
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                </div>

                <div className='flex items-center gap-4 rounded-lg border border-l-4 border-primary bg-background p-4'>
                  <div className='flex-1'>
                    <p className='text-sm text-muted-foreground'>
                      By submitting this evaluation, you confirm that the
                      information provided is accurate and complete.
                    </p>
                  </div>
                  <Button
                    type='submit'
                    className='gap-2'
                    disabled={form.formState.isSubmitting}
                  >
                    <FileText className='h-4 w-4' />
                    Submit Evaluation
                  </Button>
                </div>
              </form>
            </Form>
          </>
        )}

        {pageState === 'submitting' && (
          <div className='flex items-center justify-center py-12'>
            <Loader2 className='h-8 w-8 animate-spin text-primary' />
          </div>
        )}
      </div>
    </div>
  )
}
