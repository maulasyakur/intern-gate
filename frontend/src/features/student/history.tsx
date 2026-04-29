import { useMemo } from 'react'
import { format } from 'date-fns'
import { Building2, CalendarDays, FileText, FileX } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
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
import {
  getRegistrations,
  getMyReports,
  type Registration,
  type InternshipReport,
} from '@/features/history-api'

function formatDate(dateStr: string) {
  try {
    return format(new Date(dateStr), 'dd/MM/yyyy')
  } catch {
    return dateStr
  }
}

function getStatusBadgeVariant(status: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    PENDING: 'outline',
    APPROVED: 'secondary',
    AWAITING_SUPERVISOR: 'secondary',
    AWAITING_ADVISOR: 'secondary',
    ACTIVE: 'default',
    REPORT_SUBMITTED: 'secondary',
    EVALUATION_SUBMITTED: 'secondary',
    REJECTED: 'destructive',
    SUPERVISOR_REJECTED: 'destructive',
    ADVISOR_REJECTED: 'destructive',
    REVISION_REQUIRED: 'outline',
    ADVISOR_REVISION_REQUIRED: 'outline',
  }
  return map[status] ?? 'outline'
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: 'Pending',
    APPROVED: 'Approved',
    AWAITING_SUPERVISOR: 'Awaiting Supervisor',
    AWAITING_ADVISOR: 'Awaiting Advisor',
    ACTIVE: 'Active',
    REPORT_SUBMITTED: 'Report Submitted',
    EVALUATION_SUBMITTED: 'Evaluation Submitted',
    REJECTED: 'Rejected',
    SUPERVISOR_REJECTED: 'Rejected by Supervisor',
    ADVISOR_REJECTED: 'Rejected by Advisor',
    REVISION_REQUIRED: 'Revision Required',
    ADVISOR_REVISION_REQUIRED: 'Revision Required',
  }
  return labels[status] ?? status
}

interface MergedRecord extends Registration {
  report?: InternshipReport
}

export function History() {
  const { data: registrations, isLoading: loadingRegs } = useQuery({
    queryKey: ['registrations'],
    queryFn: getRegistrations,
  })

  const { data: reports, isLoading: loadingReports } = useQuery({
    queryKey: ['reports'],
    queryFn: getMyReports,
  })

  const mergedData = useMemo((): MergedRecord[] => {
    if (!registrations) return []

    const reportMap = new Map(reports?.map((r) => [r.registrationId, r]) ?? [])

    return registrations.map((reg) => ({
      ...reg,
      report: reportMap.get(reg.id),
    }))
  }, [registrations, reports])

  const isLoading = loadingRegs || loadingReports

  if (isLoading) {
    return (
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Student Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>Internship History</h1>
        </div>
        <div className='flex items-center justify-center p-8'>
          <div className='h-8 w-8 animate-spin rounded-full border-b-2 border-primary'></div>
        </div>
      </div>
    )
  }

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
          {mergedData.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-10'>
              <Building2 className='h-12 w-12 text-muted-foreground' />
              <p className='mt-4 text-muted-foreground'>No internships yet.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Report</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mergedData.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className='font-medium'>
                      <div className='flex items-center gap-2'>
                        <Building2 className='h-4 w-4 text-purple-600' />
                        {item.companyName}
                      </div>
                    </TableCell>
                    <TableCell>{item.internshipType ?? 'BBM325'}</TableCell>
                    <TableCell>{formatDate(item.startDate)}</TableCell>
                    <TableCell>{formatDate(item.endDate)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={getStatusBadgeVariant(item.status)}
                        className='gap-1'
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            item.status === 'ACTIVE'
                              ? 'bg-green-500'
                              : item.status === 'REJECTED'
                                ? 'bg-red-500'
                                : 'bg-current'
                          }`}
                        />
                        {getStatusLabel(item.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {item.report ? (
                        <div className='flex items-center gap-2 text-sm'>
                          <FileText className='h-4 w-4 text-green-600' />
                          <span className='text-muted-foreground'>
                            {item.report.originalFileName}
                          </span>
                          <span className='text-xs text-muted-foreground'>
                            ({formatDate(item.report.submittedAt)})
                          </span>
                        </div>
                      ) : (
                        <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                          <FileX className='h-4 w-4' />
                          <span>Pending</span>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  )
}