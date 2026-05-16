import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CheckCircle2, ClipboardList, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

const questions = [
  {
    id: 1,
    label: 'How would you rate your overall internship experience?',
  },
  {
    id: 2,
    label: 'How well did the internship match your career goals?',
  },
  {
    id: 3,
    label: 'How would you rate the supervision you received?',
  },
  {
    id: 4,
    label: 'How useful was the learning experience?',
  },
  {
    id: 5,
    label: 'Would you recommend this internship to other students?',
  },
]

const mockInternships = [
  { id: 1, company: 'Black Mesa Research', startDate: '2024-06-01', endDate: '2024-09-01' },
  { id: 2, company: 'Aperture Laboratories', startDate: '2025-01-15', endDate: '2025-04-15' },
]

const surveySchema = z.object({
  internshipId: z.string().min(1, 'Please select an internship'),
  q1: z.string().min(1, 'Please rate this question'),
  q2: z.string().min(1, 'Please rate this question'),
  q3: z.string().min(1, 'Please rate this question'),
  q4: z.string().min(1, 'Please rate this question'),
  q5: z.string().min(1, 'Please rate this question'),
  comments: z.string().optional(),
})

type SurveyFormData = z.infer<typeof surveySchema>

export function Survey() {
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const form = useForm<SurveyFormData>({
    resolver: zodResolver(surveySchema),
    defaultValues: {
      internshipId: '',
      q1: '',
      q2: '',
      q3: '',
      q4: '',
      q5: '',
      comments: '',
    },
  })

  async function onSubmit(_data: SurveyFormData) {
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 1500))
    setSubmitting(false)
    setSubmitted(true)
    toast.success('Survey submitted successfully!')
  }

  if (submitted) {
    return (
      <>
        <div className='mb-4 flex items-center justify-between space-y-2'>
          <div>
            <p className='text-sm text-muted-foreground'>Student Portal</p>
            <h1 className='text-2xl font-bold tracking-tight'>
              Feedback Survey
            </h1>
          </div>
        </div>
        <div className='mx-auto max-w-md text-center'>
          <div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-950'>
            <CheckCircle2 className='h-8 w-8 text-green-600' />
          </div>
          <h2 className='mb-2 text-xl font-bold'>Thank You!</h2>
          <p className='text-muted-foreground'>
            Your feedback has been recorded and will help improve the program
            for future students.
          </p>
        </div>
      </>
    )
  }

  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Student Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>
            Feedback Survey
          </h1>
        </div>
      </div>

      <div className='max-w-2xl'>
        <Card>
          <CardHeader className='pb-2'>
            <div className='flex items-center gap-3'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                <ClipboardList className='h-4 w-4 text-purple-600' />
              </div>
              <div>
                <CardTitle className='text-base'>
                  Internship Feedback Form
                </CardTitle>
                <CardDescription>
                  Your feedback helps improve the program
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
                <FormField
                  control={form.control}
                  name='internshipId'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                        Internship
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder='Select an internship...' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {mockInternships.map((internship) => (
                            <SelectItem
                              key={internship.id}
                              value={internship.id.toString()}
                            >
                              {internship.company} ({internship.startDate} →{' '}
                              {internship.endDate})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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
                                  id={`q${question.id}-${option}`}
                                  className='sr-only'
                                />
                                <Label
                                  htmlFor={`q${question.id}-${option}`}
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

                <Button className='w-full' disabled={submitting} type='submit'>
                  <Send className='mr-2 h-4 w-4' />
                  {submitting ? 'Submitting...' : 'Submit Survey'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
