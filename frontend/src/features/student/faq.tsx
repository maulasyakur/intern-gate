import { HelpCircle, Mail, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

const faqItems = [
  {
    id: 'item-1',
    question: 'How do I apply for an internship?',
    answer:
      'Navigate to "Apply for Internship" from the sidebar or click "New Application" on the dashboard. Fill in the required details including company information and submit your application for coordinator approval.',
  },
  {
    id: 'item-2',
    question: 'What documents do I need to submit?',
    answer:
      'You will need to submit your internship report, company acceptance letter, and supervisor confirmation. Make sure all documents are in PDF or DOC format.',
  },
  {
    id: 'item-3',
    question: 'How long does the approval process take?',
    answer:
      'The coordinator typically reviews applications within 5-7 business days. You will receive notifications about the status of your application.',
  },
  {
    id: 'item-4',
    question: 'Can I change my internship company after approval?',
    answer:
      'Once your internship is approved, changes require a new application. Please contact your coordinator for exceptional cases.',
  },
  {
    id: 'item-5',
    question: 'What happens if I miss the report deadline?',
    answer:
      'Missing the deadline may result in an invalid internship. Contact your coordinator immediately if you anticipate any delays.',
  },
  {
    id: 'item-6',
    question: 'How many working days are required?',
    answer:
      'BBM325 requires 90 working days. You can track your progress on the dashboard.',
  },
]

function FAQItem({
  question,
  answer,
}: {
  question: string
  answer: string
}) {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <div className='border-b border-border/50 last:border-0'>
      <button
        type='button'
        onClick={() => setIsOpen(!isOpen)}
        className='flex w-full items-center justify-between py-4 text-left text-sm font-medium hover:text-foreground/80'
      >
        <span>{question}</span>
        <HelpCircle
          className={`h-4 w-4 flex-shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
      {isOpen && (
        <div className='pb-4 text-sm text-muted-foreground'>
          {answer}
        </div>
      )}
    </div>
  )
}

import * as React from 'react'

export function FAQ() {
  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Student Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>Help & FAQ</h1>
        </div>
      </div>

      <div className='grid gap-4 lg:grid-cols-3'>
        <div className='lg:col-span-2 space-y-4'>
          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                  <HelpCircle className='h-4 w-4 text-purple-600' />
                </div>
                <div>
                  <CardTitle className='text-base'>
                    Frequently Asked Questions
                  </CardTitle>
                  <CardDescription>
                    Find answers to common questions
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {faqItems.map((item) => (
                <FAQItem
                  key={item.id}
                  question={item.question}
                  answer={item.answer}
                />
              ))}
            </CardContent>
          </Card>
        </div>

        <div className='space-y-4'>
          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950'>
                  <HelpCircle className='h-4 w-4 text-amber-600' />
                </div>
                <div>
                  <CardTitle className='text-base'>Contact Support</CardTitle>
                  <CardDescription>Need more help?</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='rounded-lg bg-purple-50 p-4 dark:bg-purple-950/30'>
                <div className='flex items-center gap-2'>
                  <Mail className='h-4 w-4 text-purple-600' />
                  <div className='text-sm font-medium'>
                    Email Coordinator
                  </div>
                </div>
                <div className='mt-2 text-xs text-muted-foreground'>
                  coordinator@university.edu
                </div>
                <Button size='sm' className='mt-3 w-full'>
                  <Mail className='mr-2 h-4 w-4' />
                  Send Email
                </Button>
              </div>

              <div className='rounded-lg bg-muted p-4'>
                <div className='flex items-center gap-2'>
                  <MessageCircle className='h-4 w-4' />
                  <div className='text-sm font-medium'>
                    Help Center
                  </div>
                </div>
                <div className='mt-2 text-xs text-muted-foreground'>
                  Browse more resources
                </div>
                <Button
                  size='sm'
                  variant='outline'
                  className='mt-3 w-full'
                >
                  Visit Help Center
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}