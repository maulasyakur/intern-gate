import { Calendar } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Calendar as CalendarComponent } from '@/components/ui/calendar'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useState } from 'react'

const mockDeadlines = [
  {
    id: 1,
    title: 'Report Submission',
    course: 'BBM325',
    dueDate: '15/05/2025',
    daysLeft: 15,
    urgent: true,
    completed: false,
  },
  {
    id: 2,
    title: 'Feedback Survey',
    course: 'BBM325',
    dueDate: '30/05/2025',
    daysLeft: 30,
    urgent: false,
    completed: false,
  },
  {
    id: 3,
    title: 'BBM425 Application',
    course: 'BBM425',
    dueDate: 'Next semester',
    daysLeft: null,
    urgent: false,
    completed: false,
  },
]

export function Deadlines() {
  const [date] = useState(new Date())

  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Student Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>Deadlines</h1>
        </div>
      </div>

      <div className='grid gap-4 lg:grid-cols-7'>
        <div className='lg:col-span-4 space-y-4'>
          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                  <Calendar className='h-4 w-4 text-purple-600' />
                </div>
                <div className='flex-1'>
                  <CardTitle className='text-base'>Calendar</CardTitle>
                  <CardDescription>View all deadlines</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CalendarComponent
                mode='single'
                selected={date}
                className='rounded-md border'
              />
            </CardContent>
          </Card>
        </div>

        <div className='lg:col-span-3 space-y-4'>
          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950'>
                  <Calendar className='h-4 w-4 text-amber-600' />
                </div>
                <div>
                  <CardTitle className='text-base'>Upcoming Deadlines</CardTitle>
                  <CardDescription>
                    {mockDeadlines.filter((d) => !d.completed).length} remaining
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {mockDeadlines.map((deadline) => (
                <div
                  key={deadline.id}
                  className='flex items-center gap-3 border-b border-border/50 py-3 last:border-0 last:pb-0'
                >
                  <div
                    className={`h-1 w-1 flex-shrink-0 rounded-full ${
                      deadline.urgent ? 'bg-red-500' : 'bg-amber-500'
                    }`}
                  />
                  <div className='flex-1 min-w-0'>
                    <div className='text-sm font-medium truncate'>
                      {deadline.title}
                    </div>
                    <div className='text-xs text-muted-foreground'>
                      {deadline.course} · Due {deadline.dueDate}
                    </div>
                  </div>
                  <Badge
                    variant={deadline.urgent ? 'destructive' : 'secondary'}
                    className='text-xs flex-shrink-0'
                  >
                    {deadline.daysLeft !== null
                      ? `${deadline.daysLeft}d`
                      : deadline.completed
                        ? 'Done'
                        : 'TBD'}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}