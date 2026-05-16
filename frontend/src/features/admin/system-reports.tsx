import {
  Building2,
  CheckCircle2,
  Download,
  FileBarChart,
  GraduationCap,
  ScrollText,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react'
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

const mockStats = {
  totalInternships: 48,
  activeInternships: 12,
  completedSuccessful: 28,
  completedUnsuccessful: 5,
  pendingReviews: 3,
  totalStudents: 142,
  participatingStudents: 45,
  approvalRate: 85,
  averageDuration: 67,
}

const mockCompanyDistribution = [
  { company: 'Black Mesa Research', count: 8, rate: 17 },
  { company: 'Aperture Science', count: 6, rate: 13 },
  { company: 'ASELSAN', count: 5, rate: 10 },
  { company: 'HAVELSAN', count: 4, rate: 8 },
  { company: 'TÜBİTAK', count: 4, rate: 8 },
  { company: 'Microsoft Turkey', count: 3, rate: 6 },
  { company: 'Turkish Aerospace', count: 3, rate: 6 },
  { company: 'STM Defense', count: 2, rate: 4 },
  { company: 'Other', count: 13, rate: 28 },
]

const mockTypeBreakdown = [
  { type: 'BBM325', total: 32, successful: 20, unsuccessful: 3, active: 9, rate: 87 },
  { type: 'BBM425', total: 16, successful: 8, unsuccessful: 2, active: 6, rate: 80 },
]

const mockComplianceStats = [
  { metric: 'On-time report submission', value: 78, target: 90 },
  { metric: 'Supervisor evaluation completed', value: 72, target: 85 },
  { metric: 'Coordinator finalization within 3 days', value: 65, target: 100 },
  { metric: 'Semester gap rule compliance', value: 95, target: 100 },
  { metric: 'Minimum duration met', value: 92, target: 100 },
]

export function AdminSystemReports() {
  return (
    <>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <p className='text-sm text-muted-foreground'>Admin Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>System Reports</h1>
        </div>
        <Button variant='outline' size='sm' onClick={() => {}}>
          <Download className='mr-2 h-4 w-4' />
          Export Report
        </Button>
      </div>

      <div className='mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard label='Total Internships' value={mockStats.totalInternships} sub='All time' icon={ScrollText} color='blue' />
        <StatCard label='Active Internships' value={mockStats.activeInternships} sub='Currently in progress' icon={TrendingUp} color='green' />
        <StatCard label='Successful' value={mockStats.completedSuccessful} sub='Completed successfully' icon={CheckCircle2} color='green' />
        <StatCard label='Unsuccessful' value={mockStats.completedUnsuccessful} sub='Did not complete' icon={XCircle} color='red' />
      </div>

      <div className='grid gap-4 md:grid-cols-2'>
        <Card>
          <CardHeader>
            <div className='flex items-center gap-3'>
              <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950'>
                <GraduationCap className='h-5 w-5 text-blue-600' />
              </div>
              <div>
                <CardTitle className='text-base'>Internship Type Breakdown</CardTitle>
                <CardDescription>Distribution by internship type</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Successful</TableHead>
                  <TableHead>Unsuccessful</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead>Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockTypeBreakdown.map((row) => (
                  <TableRow key={row.type}>
                    <TableCell className='font-medium'>{row.type}</TableCell>
                    <TableCell>{row.total}</TableCell>
                    <TableCell className='text-green-600'>{row.successful}</TableCell>
                    <TableCell className='text-red-600'>{row.unsuccessful}</TableCell>
                    <TableCell>{row.active}</TableCell>
                    <TableCell>
                      <Badge variant={row.rate >= 85 ? 'default' : 'secondary'}>{row.rate}%</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className='flex items-center gap-3'>
              <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                <Building2 className='h-5 w-5 text-purple-600' />
              </div>
              <div>
                <CardTitle className='text-base'>Top Companies</CardTitle>
                <CardDescription>Most popular internship destinations</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead>Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockCompanyDistribution.map((row) => (
                  <TableRow key={row.company}>
                    <TableCell className='font-medium'>{row.company}</TableCell>
                    <TableCell>{row.count}</TableCell>
                    <TableCell>
                      <div className='flex items-center gap-2'>
                        <div className='h-2 w-24 overflow-hidden rounded-full bg-muted'>
                          <div
                            className='h-full rounded-full bg-primary'
                            style={{ width: `${row.rate}%` }}
                          />
                        </div>
                        <span className='text-xs text-muted-foreground'>{row.rate}%</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card className='mt-4'>
        <CardHeader>
          <div className='flex items-center gap-3'>
            <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950'>
              <FileBarChart className='h-5 w-5 text-amber-600' />
            </div>
            <div>
              <CardTitle className='text-base'>Compliance Metrics</CardTitle>
              <CardDescription>Rule compliance rates across all internships</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            {mockComplianceStats.map((stat) => (
              <div key={stat.metric} className='flex items-center justify-between'>
                <span className='text-sm'>{stat.metric}</span>
                <div className='flex items-center gap-3'>
                  <div className='h-2 w-32 overflow-hidden rounded-full bg-muted sm:w-48'>
                    <div
                      className={`h-full rounded-full ${
                        stat.value >= stat.target ? 'bg-green-500' : stat.value >= 70 ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${stat.value}%` }}
                    />
                  </div>
                  <span className={`text-sm font-medium ${
                    stat.value >= stat.target ? 'text-green-600' : stat.value >= 70 ? 'text-amber-600' : 'text-red-600'
                  }`}>
                    {stat.value}%
                  </span>
                  <span className='text-xs text-muted-foreground'>target {stat.target}%</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className='mt-4'>
        <CardHeader>
          <CardTitle className='text-base'>Summary</CardTitle>
          <CardDescription>Key performance indicators</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='grid gap-4 sm:grid-cols-3'>
            <div className='rounded-lg border p-4'>
              <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                <Users className='h-4 w-4' />
                Participation Rate
              </div>
              <div className='mt-1 text-2xl font-bold'>
                {Math.round((mockStats.participatingStudents / mockStats.totalStudents) * 100)}%
              </div>
              <div className='text-xs text-muted-foreground'>
                {mockStats.participatingStudents} of {mockStats.totalStudents} students
              </div>
            </div>
            <div className='rounded-lg border p-4'>
              <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                <CheckCircle2 className='h-4 w-4' />
                Approval Rate
              </div>
              <div className='mt-1 text-2xl font-bold'>{mockStats.approvalRate}%</div>
              <div className='text-xs text-muted-foreground'>
                Of all submitted applications
              </div>
            </div>
            <div className='rounded-lg border p-4'>
              <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                <ScrollText className='h-4 w-4' />
                Avg. Duration
              </div>
              <div className='mt-1 text-2xl font-bold'>{mockStats.averageDuration} days</div>
              <div className='text-xs text-muted-foreground'>
                Across completed internships
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  )
}
