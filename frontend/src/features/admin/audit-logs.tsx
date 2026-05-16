import { useMemo, useState } from 'react'
import {
  Download,
  FileText,
  LogIn,
  LogOut,
  RotateCcw,
  Shield,
  Trash2,
  UserCheck,
  UserCog,
  UserX,
} from 'lucide-react'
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
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnFiltersState,
  type SortingState,
} from '@tanstack/react-table'
import {
  DataTablePagination,
  DataTableColumnHeader,
  DataTableToolbar,
} from '@/components/data-table'

type LogAction = 'create' | 'update' | 'delete' | 'login' | 'logout' | 'approve' | 'reject' | 'deactivate' | 'activate'

type AuditEntry = {
  id: number
  action: LogAction
  actionLabel: string
  actor: string
  actorRole: string
  target: string
  targetType: string
  timestamp: string
  details: string
}

const actionIcons: Record<LogAction, React.ElementType> = {
  create: FileText,
  update: UserCog,
  delete: Trash2,
  login: LogIn,
  logout: LogOut,
  approve: UserCheck,
  reject: UserX,
  deactivate: UserX,
  activate: UserCheck,
}

const actionColors: Record<LogAction, string> = {
  create: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  update: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  delete: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  login: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
  logout: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  approve: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
  reject: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  deactivate: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  activate: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
}

const mockLogs: AuditEntry[] = [
  { id: 1, action: 'create', actionLabel: 'User Created', actor: 'Admin User', actorRole: 'ADMIN', target: 'New student account (Alyx Vance)', targetType: 'User', timestamp: '2026-04-28 10:30', details: 'Account created with role STUDENT via admin panel' },
  { id: 2, action: 'update', actionLabel: 'Role Updated', actor: 'Admin User', actorRole: 'ADMIN', target: 'John Coordinator → ADMIN', targetType: 'User', timestamp: '2026-04-27 14:15', details: 'Role changed from COORDINATOR to ADMIN' },
  { id: 3, action: 'approve', actionLabel: 'Internship Approved', actor: 'John Coordinator', actorRole: 'COORDINATOR', target: 'Gordon Freeman — Black Mesa', targetType: 'Registration', timestamp: '2026-04-26 09:00', details: 'BBM325 internship at Black Mesa Research approved' },
  { id: 4, action: 'login', actionLabel: 'Login', actor: 'Sarah Advisor', actorRole: 'ADVISOR', target: 'Session from 192.168.1.42', targetType: 'Auth', timestamp: '2026-04-28 08:15', details: 'Successful login via web interface' },
  { id: 5, action: 'reject', actionLabel: 'Application Rejected', actor: 'John Coordinator', actorRole: 'COORDINATOR', target: 'Bob Student — Aperture Science', targetType: 'Registration', timestamp: '2026-04-25 16:45', details: 'Rejected: insufficient documentation provided' },
  { id: 6, action: 'deactivate', actionLabel: 'User Deactivated', actor: 'Admin User', actorRole: 'ADMIN', target: 'Eli Maxwell account', targetType: 'User', timestamp: '2026-04-24 11:20', details: 'Account deactivated due to graduation' },
  { id: 7, action: 'create', actionLabel: 'FAQ Entry Created', actor: 'Admin User', actorRole: 'ADMIN', target: 'New FAQ: "How do I apply?"', targetType: 'FAQ', timestamp: '2026-04-23 13:00', details: 'FAQ entry added to help center' },
  { id: 8, action: 'logout', actionLabel: 'Logout', actor: 'Gordon Freeman', actorRole: 'STUDENT', target: 'Session expired', targetType: 'Auth', timestamp: '2026-04-22 17:30', details: 'User logged out' },
  { id: 9, action: 'approve', actionLabel: 'Commitment Approved', actor: 'Sarah Advisor', actorRole: 'ADVISOR', target: 'Alyx Vance commitment doc', targetType: 'Commitment', timestamp: '2026-04-21 10:00', details: 'Multidisciplinary commitment document approved' },
  { id: 10, action: 'update', actionLabel: 'Rule Updated', actor: 'Admin User', actorRole: 'ADMIN', target: 'BBM325 min days → 90', targetType: 'RuleConfig', timestamp: '2026-04-20 09:30', details: 'Minimum duration for BBM325 changed from 75 to 90 days' },
  { id: 11, action: 'create', actionLabel: 'Announcement Posted', actor: 'Admin User', actorRole: 'ADMIN', target: 'Deadline extension announcement', targetType: 'Announcement', timestamp: '2026-04-19 15:00', details: 'New announcement: BBM425 deadline extended to June 15' },
  { id: 12, action: 'login', actionLabel: 'Login', actor: 'Admin User', actorRole: 'ADMIN', target: 'Session from 192.168.1.10', targetType: 'Auth', timestamp: '2026-04-28 08:00', details: 'Successful login via web interface' },
  { id: 13, action: 'delete', actionLabel: 'User Deleted', actor: 'Admin User', actorRole: 'ADMIN', target: 'Test account #42', targetType: 'User', timestamp: '2026-04-18 14:20', details: 'Test user account permanently removed' },
  { id: 14, action: 'update', actionLabel: 'Semester Updated', actor: 'Admin User', actorRole: 'ADMIN', target: '2025-2026 Spring dates', targetType: 'Semester', timestamp: '2026-04-17 11:00', details: 'Course end date changed to 2026-06-14' },
  { id: 15, action: 'approve', actionLabel: 'Report Approved', actor: 'John Coordinator', actorRole: 'COORDINATOR', target: 'Gordon Freeman internship report', targetType: 'Report', timestamp: '2026-04-16 09:00', details: 'Internship report marked as successful' },
  { id: 16, action: 'activate', actionLabel: 'User Activated', actor: 'Admin User', actorRole: 'ADMIN', target: 'Barney Calhoun account', targetType: 'User', timestamp: '2026-04-15 10:30', details: 'Account reactivated after hold period' },
  { id: 17, action: 'create', actionLabel: 'Semester Created', actor: 'Admin User', actorRole: 'ADMIN', target: '2026-2027 Fall', targetType: 'Semester', timestamp: '2026-04-14 08:00', details: 'New academic semester added: 2026-2027 Fall' },
  { id: 18, action: 'login', actionLabel: 'Login Failed', actor: 'Unknown', actorRole: '-', target: 'Failed attempt for admin@cs.hacettepe.edu.tr', targetType: 'Auth', timestamp: '2026-04-13 23:15', details: 'Invalid password — 3rd failed attempt' },
  { id: 19, action: 'reject', actionLabel: 'Commitment Rejected', actor: 'Sarah Advisor', actorRole: 'ADVISOR', target: 'Charlie Student commitment doc', targetType: 'Commitment', timestamp: '2026-04-12 14:00', details: 'Document rejected: missing advisor signature' },
  { id: 20, action: 'update', actionLabel: 'Rule Updated', actor: 'Admin User', actorRole: 'ADMIN', target: 'Report deadline offset → 30 days', targetType: 'RuleConfig', timestamp: '2026-04-11 09:00', details: 'Report submission deadline offset changed from 45 to 30 days' },
]

function ActionBadge({ action }: { action: LogAction }) {
  const Icon = actionIcons[action]
  return (
    <Badge className={`gap-1 ${actionColors[action]}`}>
      <Icon className='h-3 w-3' />
      {action.charAt(0).toUpperCase() + action.slice(1)}
    </Badge>
  )
}

const columnHelper = createColumnHelper<AuditEntry>()

export function AdminAuditLogs() {
  const [sorting, setSorting] = useState<SortingState>([{ id: 'timestamp', desc: true }])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const uniqueActions = useMemo(() => {
    const actions = new Set(mockLogs.map((l) => l.action))
    return Array.from(actions)
  }, [])

  const columns = useMemo(
    () => [
      columnHelper.accessor('action', {
        header: ({ column }) => <DataTableColumnHeader column={column} title='Action' />,
        cell: (info) => <ActionBadge action={info.getValue()} />,
        filterFn: 'arrIncludesSome',
      }),
      columnHelper.accessor('actor', {
        header: ({ column }) => <DataTableColumnHeader column={column} title='Actor' />,
      }),
      columnHelper.accessor('target', {
        header: ({ column }) => <DataTableColumnHeader column={column} title='Target' />,
      }),
      columnHelper.accessor('targetType', {
        header: 'Type',
        cell: (info) => <Badge variant='outline'>{info.getValue()}</Badge>,
      }),
      columnHelper.accessor('timestamp', {
        header: ({ column }) => <DataTableColumnHeader column={column} title='Timestamp' />,
        sortingFn: 'datetime',
      }),
    ],
    []
  )

  const table = useReactTable({
    data: mockLogs,
    columns,
    state: { sorting, columnFilters, globalFilter },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  return (
    <>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <p className='text-sm text-muted-foreground'>Admin Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>Audit Logs</h1>
        </div>
        <Button variant='outline' size='sm' onClick={() => toast.success('Logs exported (mock)')}>
          <Download className='mr-2 h-4 w-4' />
          Export
        </Button>
      </div>

      <div className='mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard label='Total Events' value={mockLogs.length} sub='All recorded events' icon={FileText} color='blue' />
        <StatCard label='Today' value={3} sub='Events today' icon={RotateCcw} color='green' />
        <StatCard label='User Actions' value={mockLogs.filter((l) => l.targetType === 'User').length} sub='User management events' icon={Shield} color='purple' />
        <StatCard label='Auth Events' value={mockLogs.filter((l) => l.targetType === 'Auth').length} sub='Login/logout activity' icon={LogIn} color='amber' />
      </div>

      <Card>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <div>
              <CardTitle>Event Log</CardTitle>
              <CardDescription>Complete audit trail of system activity</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <DataTableToolbar
              table={table}
              searchPlaceholder='Search logs...'
              searchKey='target'
              filters={[
                {
                  columnId: 'action',
                  title: 'Action Type',
                  options: uniqueActions.map((a) => ({ label: a.charAt(0).toUpperCase() + a.slice(1), value: a })),
                },
              ]}
            />
            <div className='rounded-md border'>
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id}>
                          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table.getRowModel().rows.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={columns.length} className='h-24 text-center'>
                        No results.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <DataTablePagination table={table} />
          </div>
        </CardContent>
      </Card>

      <div className='mt-4'>
        <Card>
          <CardHeader>
            <CardTitle className='text-base'>Retention Policy</CardTitle>
            <CardDescription>Audit log management settings</CardDescription>
          </CardHeader>
          <CardContent>
            <p className='text-sm text-muted-foreground'>
              Audit logs are retained for 365 days. Logs older than this threshold are automatically archived.
              Export logs before the retention period ends to maintain compliance records.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  )
}


