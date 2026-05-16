import { ClipboardList, Download, Eye } from 'lucide-react'
import { toast } from 'sonner'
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { StatCard } from '@/components/stat-card'

const surveyData = [
  { id: 1, student: 'Gordon Freeman', company: 'Black Mesa', course: 'BBM325', avgRating: 4.6, date: '2026-04-20', type: 'Student' },
  { id: 2, student: 'Gordon Freeman', company: 'Black Mesa', course: 'BBM325', avgRating: 4.2, date: '2026-04-21', type: 'Supervisor' },
  { id: 3, student: 'Alyx Vance', company: 'Aperture Labs', course: 'BBM425', avgRating: 3.8, date: '2026-03-15', type: 'Student' },
  { id: 4, student: 'Alyx Vance', company: 'Aperture Labs', course: 'BBM425', avgRating: 4.0, date: '2026-03-16', type: 'Supervisor' },
]

export function CoordinatorSurveyResponses() {
  return (
    <>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <p className='text-sm text-muted-foreground'>Coordinator Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>Survey Responses</h1>
        </div>
        <Button variant='outline' size='sm' onClick={() => toast.success('Report exported (mock)')}>
          <Download className='mr-2 h-4 w-4' />
          Export
        </Button>
      </div>

      <div className='mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        <StatCard label='Total Responses' value={surveyData.length} sub='All submitted surveys' icon={ClipboardList} color='blue' />
        <StatCard label='Student' value={surveyData.filter((s) => s.type === 'Student').length} sub='Student surveys' icon={ClipboardList} color='green' />
        <StatCard label='Supervisor' value={surveyData.filter((s) => s.type === 'Supervisor').length} sub='Supervisor surveys' icon={ClipboardList} color='purple' />
      </div>

      <Card>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <div>
              <CardTitle>Survey Responses</CardTitle>
              <CardDescription>Feedback from your assigned students and their supervisors</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Avg Rating</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className='w-20'>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {surveyData.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className='font-medium'>{entry.student}</TableCell>
                  <TableCell>{entry.company}</TableCell>
                  <TableCell>{entry.course}</TableCell>
                  <TableCell>{entry.avgRating.toFixed(1)}</TableCell>
                  <TableCell>
                    <Badge variant={entry.type === 'Student' ? 'secondary' : 'outline'}>
                      {entry.type}
                    </Badge>
                  </TableCell>
                  <TableCell>{entry.date}</TableCell>
                  <TableCell>
                    <Button variant='ghost' size='icon' onClick={() => toast.info('Survey detail view (mock)')}>
                      <Eye className='h-4 w-4' />
                    </Button>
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
