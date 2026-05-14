import { useState } from 'react'
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Plus,
  XCircle,
  Pencil,
  Trash2,
} from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from 'sonner'

type PublicHoliday = {
  date: string
  name: string
}

type Semester = {
  id: number
  name: string
  courseStartDate: string
  courseEndDate: string
  reportDeadline: string
  isActive: boolean
  holidays: PublicHoliday[]
}

const mockSemesters: Semester[] = [
  {
    id: 1,
    name: '2024-2025 Fall',
    courseStartDate: '2024-09-16',
    courseEndDate: '2025-01-12',
    reportDeadline: '2025-02-12',
    isActive: false,
    holidays: [
      { date: '2024-10-29', name: 'Republic Day' },
      { date: '2025-01-01', name: "New Year's Day" },
    ],
  },
  {
    id: 2,
    name: '2024-2025 Spring',
    courseStartDate: '2025-02-17',
    courseEndDate: '2025-06-15',
    reportDeadline: '2025-07-15',
    isActive: false,
    holidays: [
      { date: '2025-04-23', name: 'National Sovereignty Day' },
      { date: '2025-05-01', name: 'Labor Day' },
      { date: '2025-06-07', name: 'Eid al-Adha' },
    ],
  },
  {
    id: 3,
    name: '2025-2026 Fall',
    courseStartDate: '2025-09-15',
    courseEndDate: '2026-01-11',
    reportDeadline: '2026-02-11',
    isActive: true,
    holidays: [
      { date: '2025-10-29', name: 'Republic Day' },
      { date: '2026-01-01', name: "New Year's Day" },
    ],
  },
  {
    id: 4,
    name: '2025-2026 Spring',
    courseStartDate: '2026-02-16',
    courseEndDate: '2026-06-14',
    reportDeadline: '2026-07-14',
    isActive: false,
    holidays: [
      { date: '2026-04-23', name: 'National Sovereignty Day' },
      { date: '2026-05-01', name: 'Labor Day' },
      { date: '2026-03-31', name: 'Eid al-Fitr' },
    ],
  },
]

export function CoordinatorDeadlines() {
  const activeSemester = mockSemesters.find((s) => s.isActive)
  const [selectedId, setSelectedId] = useState<number>(
    activeSemester?.id ?? mockSemesters[0].id
  )
  const selected =
    mockSemesters.find((s) => s.id === selectedId) ?? mockSemesters[0]
  const totalHolidays = mockSemesters.reduce(
    (acc, s) => acc + s.holidays.length,
    0
  )

  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Coordinator Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>
            Deadlines & Semesters
          </h1>
        </div>
      </div>

      <div className='grid gap-4 lg:grid-cols-7'>
        <div className='space-y-4 lg:col-span-4 min-w-0'>
          <Card>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <div>
                  <CardTitle>Semesters</CardTitle>
                  <CardDescription>
                    Configure academic semesters and submission deadlines
                  </CardDescription>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size='sm'>
                      <Plus />
                      Add Semester
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Semester</DialogTitle>
                      <DialogDescription>
                        Fill in the details to create a new academic semester
                      </DialogDescription>
                    </DialogHeader>
                    <div className='grid gap-4 py-4'>
                      <div className='grid gap-2'>
                        <Label htmlFor='name'>Semester Name</Label>
                        <Input id='name' placeholder='e.g. 2026-2027 Fall' />
                      </div>
                      <div className='grid gap-2'>
                        <Label htmlFor='courseStart'>Course Start Date</Label>
                        <Input id='courseStart' type='date' />
                      </div>
                      <div className='grid gap-2'>
                        <Label htmlFor='courseEnd'>Course End Date</Label>
                        <Input id='courseEnd' type='date' />
                      </div>
                      <div className='grid gap-2'>
                        <Label htmlFor='deadline'>
                          Report Submission Deadline
                        </Label>
                        <Input id='deadline' type='date' />
                      </div>
                    </div>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button variant='outline'>Cancel</Button>
                      </DialogClose>
                      <DialogClose asChild>
                        <Button
                          onClick={() =>
                            toast.success('Semester created (mock)')
                          }
                        >
                          Save
                        </Button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table className='overflow-scroll'>
                <TableHeader>
                  <TableRow>
                    <TableHead>Semester</TableHead>
                    <TableHead>Course Period</TableHead>
                    <TableHead>Report Deadline</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockSemesters.map((sem) => (
                    <TableRow
                      key={sem.id}
                      className='cursor-pointer'
                      data-state={
                        selectedId === sem.id ? 'selected' : undefined
                      }
                      onClick={() => setSelectedId(sem.id)}
                    >
                      <TableCell className='font-medium'>{sem.name}</TableCell>
                      <TableCell className='text-muted-foreground'>
                        {format(parseISO(sem.courseStartDate), 'MMM d')}
                        {' \u2013 '}
                        {format(parseISO(sem.courseEndDate), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell className='text-muted-foreground'>
                        {format(parseISO(sem.reportDeadline), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={sem.isActive ? 'default' : 'secondary'}>
                          {sem.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className='flex gap-1'>
                          <Button
                            size='icon'
                            variant='ghost'
                            onClick={(e) => {
                              e.stopPropagation()
                              toast.info('Edit feature coming soon')
                            }}
                          >
                            <Pencil />
                          </Button>
                          <Button
                            size='icon'
                            variant='ghost'
                            onClick={(e) => {
                              e.stopPropagation()
                              toast.info('Delete feature coming soon')
                            }}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className='space-y-4 lg:col-span-3'>
          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                  <Calendar className='h-4 w-4 text-purple-600' />
                </div>
                <div className='flex-1'>
                  <div className='flex items-center gap-2'>
                    <CardTitle className='text-base'>{selected.name}</CardTitle>
                    <Badge
                      variant={selected.isActive ? 'default' : 'secondary'}
                    >
                      {selected.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <CardDescription>
                    Semester details and holidays
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                <div>
                  <div className='text-xs font-medium tracking-wide text-muted-foreground uppercase'>
                    Course Period
                  </div>
                  <div className='mt-1 text-sm'>
                    {format(parseISO(selected.courseStartDate), 'MMM d, yyyy')}{' '}
                    {' \u2013 '}
                    {format(parseISO(selected.courseEndDate), 'MMM d, yyyy')}
                  </div>
                </div>
                <div>
                  <div className='text-xs font-medium tracking-wide text-muted-foreground uppercase'>
                    Report Submission Deadline
                  </div>
                  <div className='mt-1 text-sm'>
                    {format(parseISO(selected.reportDeadline), 'MMM d, yyyy')}
                  </div>
                </div>
                <div className='border-t pt-4'>
                  <div className='mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase'>
                    Public Holidays
                  </div>
                  {selected.holidays.length === 0 ? (
                    <p className='text-sm text-muted-foreground'>
                      No holidays configured
                    </p>
                  ) : (
                    <div className='space-y-1'>
                      {selected.holidays.map((h, i) => (
                        <div
                          key={i}
                          className='flex items-center gap-2 text-sm'
                        >
                          <div className='h-1.5 w-1.5 rounded-full bg-amber-500' />
                          <span className='text-muted-foreground'>
                            {format(parseISO(h.date), 'MMM d')}
                          </span>
                          <span>{h.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  className='w-full'
                  onClick={() => toast.info('Edit feature coming soon')}
                >
                  <Pencil />
                  Edit Semester
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950'>
                  <CalendarPlus className='h-4 w-4 text-blue-600' />
                </div>
                <div>
                  <CardTitle className='text-base'>Quick Overview</CardTitle>
                  <CardDescription>
                    Semester configuration summary
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className='space-y-3'>
                <div className='flex items-center justify-between border-b border-border/50 pb-2'>
                  <div className='flex items-center gap-2 text-sm'>
                    <CheckCircle2 className='h-4 w-4 text-green-500' />
                    <span>Total Semesters</span>
                  </div>
                  <span className='font-semibold'>{mockSemesters.length}</span>
                </div>
                <div className='flex items-center justify-between border-b border-border/50 pb-2'>
                  <div className='flex items-center gap-2 text-sm'>
                    <Calendar className='h-4 w-4 text-blue-500' />
                    <span>Active Semester</span>
                  </div>
                  <span className='font-semibold'>
                    {activeSemester ? activeSemester.name : 'None'}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2 text-sm'>
                    <XCircle className='h-4 w-4 text-amber-500' />
                    <span>Public Holidays</span>
                  </div>
                  <span className='font-semibold'>{totalHolidays}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
