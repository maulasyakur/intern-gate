import { useState, useEffect } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ClipboardList, Loader2, Send } from 'lucide-react'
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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

type SurveySearch = {
  token?: string
}

const questions = [
  {
    id: 1,
    label: 'How would you rate the student\'s overall performance?',
  },
  {
    id: 2,
    label: 'How well did the student meet your expectations?',
  },
  {
    id: 3,
    label: 'How would you rate the student\'s technical skills?',
  },
  {
    id: 4,
    label: 'How would you rate the system\'s usability?',
  },
  {
    id: 5,
    label: 'Would you recommend this internship program to other employers?',
  },
]

const surveySchema = z.object({
  q1: z.string().min(1, 'Please rate this question'),
  q2: z.string().min(1, 'Please rate this question'),
  q3: z.string().min(1, 'Please rate this question'),
  q4: z.string().min(1, 'Please rate this question'),
  q5: z.string().min(1, 'Please rate this question'),
  comments: z.string().optional(),
})

type SurveyFormData = z.infer<typeof surveySchema>
type PageState = 'validate' | 'form' | 'submitting'

export function SupervisorSurvey() {
  const navigate = useNavigate()
  const { token } = useSearch({ from: '/supervisor/survey/' }) as SurveySearch
  const [pageState, setPageState] = useState<PageState>('validate')

  const form = useForm<SurveyFormData>({
    resolver: zodResolver(surveySchema),
    defaultValues: {
      q1: '',
      q2: '',
      q3: '',
      q4: '',
      q5: '',
      comments: '',
    },
  })

  useEffect(() => {
    if (!token) {
      toast.error('Missing token. Please use the link provided in your email.')
      return
    }

    const timer = setTimeout(() => {
      setPageState('form')
    }, 1200)

    return () => clearTimeout(timer)
  }, [token])

  async function onSubmit(_data: SurveyFormData) {
    setPageState('submitting')

    await new Promise((r) => setTimeout(r, 1500))

    toast.success('Survey submitted successfully!')
    navigate({ to: '/supervisor/survey/success' })
  }

  return (
    <div className='min-h-screen bg-background'>
      <div className='border-b'>
        <div className='container flex h-14 items-center justify-between px-4'>
          <div className='flex items-center gap-2'>
            <div className='flex h-8 w-8 items-center justify-center rounded-md bg-primary'>
              <svg
                className='h-4 w-4 text-primary-foreground'
                viewBox='0 0 18 18'
                fill='none'
              >
                <rect x='1' y='1' width='7' height='7' rx='1.5' fill='currentColor' />
                <rect x='10' y='1' width='7' height='7' rx='1.5' fill='currentColor' opacity='0.6' />
                <rect x='1' y='10' width='7' height='7' rx='1.5' fill='currentColor' opacity='0.6' />
                <rect x='10' y='10' width='7' height='7' rx='1.5' fill='currentColor' />
              </svg>
            </div>
            <span className='text-lg font-bold'>InternGate</span>
            <span className='text-sm text-muted-foreground'>
              Supervisor Portal
            </span>
          </div>
        </div>
      </div>

      <div className='container py-8'>
        {pageState === 'validate' && (
          <div className='flex items-center justify-center py-12'>
            <Loader2 className='h-8 w-8 animate-spin text-primary' />
          </div>
        )}

        {pageState === 'submitting' && (
          <div className='flex items-center justify-center py-12'>
            <Loader2 className='h-8 w-8 animate-spin text-primary' />
          </div>
        )}

        {pageState === 'form' && (
          <div className='mx-auto max-w-2xl'>
            <div className='mb-6 text-center'>
              <div className='mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary'>
                <ClipboardList className='h-6 w-6 text-primary-foreground' />
              </div>
              <h1 className='text-xl font-bold'>Post-Internship Survey</h1>
              <p className='mt-1 text-sm text-muted-foreground'>
                Your feedback helps us improve the program
              </p>
            </div>

            <Card>
              <CardHeader className='pb-2'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                    <ClipboardList className='h-4 w-4 text-purple-600' />
                  </div>
                  <div>
                    <CardTitle className='text-base'>
                      Supervisor Feedback Form
                    </CardTitle>
                    <CardDescription>
                      Rate the student&apos;s performance and share your experience
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className='space-y-6'
                  >
                    {questions.map((question) => (
                      <FormField
                        key={question.id}
                        control={form.control}
                        name={`q${question.id}` as keyof SurveyFormData}
                        render={({ field }) => (
                          <FormItem className='space-y-3'>
                            <FormLabel className='text-sm font-medium'>
                              {question.id}. {question.label}
                            </FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                value={field.value}
                                className='flex gap-2'
                              >
                                {['1', '2', '3', '4', '5'].map((option) => (
                                  <div key={option} className='flex items-center gap-2'>
                                    <RadioGroupItem
                                      value={option}
                                      id={`supervisor-q${question.id}-${option}`}
                                      className='sr-only'
                                    />
                                    <Label
                                      htmlFor={`supervisor-q${question.id}-${option}`}
                                      className={`flex cursor-pointer items-center justify-center rounded-full border px-3 py-2 text-sm font-medium transition-colors ${
                                        field.value === option
                                          ? 'border-primary bg-primary text-primary-foreground'
                                          : 'border-input text-muted-foreground hover:bg-muted hover:text-foreground'
                                      }`}
                                    >
                                      {option}
                                    </Label>
                                  </div>
                                ))}
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ))}

                    <FormField
                      control={form.control}
                      name='comments'
                      render={({ field }) => (
                        <FormItem className='space-y-3'>
                          <FormLabel className='text-sm font-medium'>
                            Additional Comments (optional)
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder='Share any additional feedback or suggestions...'
                              className='min-h-[100px]'
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button className='w-full' type='submit'>
                      <Send className='mr-2 h-4 w-4' />
                      Submit Survey
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            {token && (
              <div className='mt-4 text-center text-xs text-muted-foreground'>
                Token: <code className='font-mono'>{token}</code>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
