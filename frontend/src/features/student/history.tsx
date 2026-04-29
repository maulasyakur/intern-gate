import { Building2, CalendarDays } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const mockHistory = [
  {
    id: 1,
    company: 'Tech Company A.Ş.',
    course: 'BBM325',
    workingDays: 45,
    startDate: '15/01/2025',
    endDate: '15/06/2025',
    status: 'Active',
  },
  {
    id: 2,
    company: 'BBM425 slot',
    course: 'BBM425',
    workingDays: 0,
    startDate: 'TBD',
    endDate: 'TBD',
    status: 'Pending',
  },
  {
    id: 3,
    company: 'Another Corp',
    course: 'BBM325',
    workingDays: 30,
    startDate: '01/06/2024',
    endDate: '30/07/2024',
    status: 'Completed',
  },
]

export function History() {
  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Student Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>Internship History</h1>
        </div>
      </div>

      <Card>
        <CardHeader className='pb-2'>
          <div className='flex items-center gap-3'>
            <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950'>
              <CalendarDays className='h-4 w-4 text-blue-600' />
            </div>
            <div className='flex-1'>
              <CardTitle className='text-base'>All Internships</CardTitle>
              <CardDescription>Complete compliance view</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Working Days</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockHistory.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className='font-medium'>
                    <div className='flex items-center gap-2'>
                      <Building2 className='h-4 w-4 text-purple-600' />
                      {item.company}
                    </div>
                  </TableCell>
                  <TableCell>{item.course}</TableCell>
                  <TableCell>{item.workingDays}</TableCell>
                  <TableCell>{item.startDate}</TableCell>
                  <TableCell>{item.endDate}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        item.status === 'Active'
                          ? 'secondary'
                          : item.status === 'Completed'
                            ? 'default'
                            : 'outline'
                      }
                      className='gap-1'
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          item.status === 'Active'
                            ? 'bg-green-500'
                            : item.status === 'Completed'
                              ? 'bg-blue-500'
                              : 'bg-muted-foreground'
                        }`}
                      />
                      {item.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  )
}