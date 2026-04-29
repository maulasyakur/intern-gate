import { Star, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

const questions = [
  {
    id: 1,
    label: 'How would you rate your overall internship experience?',
    options: ['1', '2', '3', '4', '5'],
  },
  {
    id: 2,
    label: 'How well did the internship match your career goals?',
    options: ['1', '2', '3', '4', '5'],
  },
  {
    id: 3,
    label: 'How would you rate the supervision you received?',
    options: ['1', '2', '3', '4', '5'],
  },
  {
    id: 4,
    label: 'How useful was the learning experience?',
    options: ['1', '2', '3', '4', '5'],
  },
  {
    id: 5,
    label: 'Would you recommend this internship to other students?',
    options: ['1', '2', '3', '4', '5'],
  },
]

export function Survey() {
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

      <div className='grid gap-4 lg:grid-cols-3'>
        <div className='lg:col-span-2 space-y-4'>
          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                  <Star className='h-4 w-4 text-purple-600' />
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
            <CardContent className='space-y-6'>
              {questions.map((question) => (
                <div key={question.id} className='space-y-3'>
                  <Label className='text-sm font-medium'>
                    {question.id}. {question.label}
                  </Label>
                  <div className='flex gap-2'>
                    {question.options.map((option) => (
                      <label
                        key={option}
                        className='flex cursor-pointer items-center justify-center rounded-full border border-input px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground peer-data-[state=checked]:border-primary'
                      >
                        <input
                          type='radio'
                          name={`question-${question.id}`}
                          value={option}
                          className='sr-only'
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                </div>
              ))}

              <div className='space-y-3'>
                <Label htmlFor='comments' className='text-sm font-medium'>
                  Additional Comments (optional)
                </Label>
                <Textarea
                  id='comments'
                  placeholder='Share any additional feedback or suggestions...'
                  className='min-h-[100px]'
                />
              </div>

              <Button className='w-full'>
                <Send className='mr-2 h-4 w-4' />
                Submit Survey
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className='space-y-4'>
          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950'>
                  <Star className='h-4 w-4 text-amber-600' />
                </div>
                <div>
                  <CardTitle className='text-base'>Survey Info</CardTitle>
                  <CardDescription>Required for completion</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='rounded-lg bg-muted p-3'>
                <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Status
                </div>
                <div className='text-sm font-medium'>Pending</div>
              </div>
              <div className='rounded-lg bg-muted p-3'>
                <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Course
                </div>
                <div className='text-sm font-medium'>BBM325</div>
              </div>
              <div className='rounded-lg bg-muted p-3'>
                <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Deadline
                </div>
                <div className='text-sm font-medium'>30/05/2025</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}