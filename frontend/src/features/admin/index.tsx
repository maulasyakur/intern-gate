import { useMemo, useState } from 'react'
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  Plus,
  Shield,
  UserRound,
  Users,
} from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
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
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

type UserRole = 'STUDENT' | 'COORDINATOR' | 'ADVISOR' | 'ADMIN'
type UserStatus = 'active' | 'inactive' | 'pending'

const mockData = {
  stats: {
    totalUsers: 156,
    activeUsers: 142,
    pendingApprovals: 8,
    coordinators: 3,
  },
  users: [
    {
      id: 1,
      name: 'Admin User',
      email: 'admin@hu.edu.tr',
      role: 'ADMIN' as UserRole,
      department: 'Computer Engineering',
      status: 'active' as UserStatus,
      lastActive: '28 Apr 2026',
    },
    {
      id: 2,
      name: 'John Coordinator',
      email: 'john@hu.edu.tr',
      role: 'COORDINATOR' as UserRole,
      department: 'Computer Engineering',
      status: 'active' as UserStatus,
      lastActive: '27 Apr 2026',
    },
    {
      id: 3,
      name: 'Sarah Advisor',
      email: 'sarah@hu.edu.tr',
      role: 'ADVISOR' as UserRole,
      department: 'Computer Engineering',
      status: 'active' as UserStatus,
      lastActive: '26 Apr 2026',
    },
    {
      id: 4,
      name: 'Alice Student',
      email: 'b21000001@hu.edu.tr',
      role: 'STUDENT' as UserRole,
      department: 'Computer Engineering',
      status: 'active' as UserStatus,
      lastActive: '28 Apr 2026',
    },
    {
      id: 5,
      name: 'Bob Student',
      email: 'b21000002@hu.edu.tr',
      role: 'STUDENT' as UserRole,
      department: 'Computer Engineering',
      status: 'pending' as UserStatus,
      lastActive: '-',
    },
    {
      id: 6,
      name: 'Charlie Student',
      email: 'b21000003@hu.edu.tr',
      role: 'STUDENT' as UserRole,
      department: 'Electrical Engineering',
      status: 'inactive' as UserStatus,
      lastActive: '15 Mar 2026',
    },
  ],
  auditLogs: [
    {
      id: 1,
      action: 'User created',
      user: 'Admin User',
      target: 'New student account',
      timestamp: '28 Apr 2026, 10:30',
    },
    {
      id: 2,
      action: 'Role updated',
      user: 'Admin User',
      target: 'John Coordinator → ADMIN',
      timestamp: '27 Apr 2026, 14:15',
    },
    {
      id: 3,
      action: 'Internship approved',
      user: 'Coordinator',
      target: 'Alice Student - EvilCorp Inc',
      timestamp: '26 Apr 2026, 09:00',
    },
  ],
}

function RoleBadge({ role }: { role: UserRole }) {
  const roleClasses = {
    ADMIN: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
    COORDINATOR:
      'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    ADVISOR:
      'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
    STUDENT:
      'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  }

  return <Badge className={roleClasses[role]}>{role}</Badge>
}

function StatusIndicator({ status }: { status: UserStatus }) {
  return (
    <div className='flex items-center gap-1.5'>
      <div
        className={`h-2 w-2 rounded-full ${
          status === 'active'
            ? 'bg-green-500'
            : status === 'pending'
              ? 'bg-amber-500'
              : 'bg-red-500'
        }`}
      />
      <span className='text-sm capitalize'>{status}</span>
    </div>
  )
}

type User = (typeof mockData.users)[0]

function AddUserDialog() {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className='mr-2 h-4 w-4' />
          Add User
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New User</DialogTitle>
          <DialogDescription>
            Create a new user account and assign their role in the system.
          </DialogDescription>
        </DialogHeader>
        <div className='grid gap-4 py-4'>
          <div className='grid gap-2'>
            <Label htmlFor='name'>Full Name</Label>
            <Input id='name' placeholder='Enter full name' />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='email'>Email</Label>
            <Input id='email' type='email' placeholder='user@hu.edu.tr' />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='role'>Role</Label>
            <select className='flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50'>
              <option>Select role</option>
              <option value='STUDENT'>Student</option>
              <option value='COORDINATOR'>Coordinator</option>
              <option value='ADVISOR'>Advisor</option>
              <option value='ADMIN'>Admin</option>
            </select>
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='department'>Department</Label>
            <Input id='department' placeholder='Computer Engineering' />
          </div>
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => setOpen(false)}>Create User</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const columnHelper = createColumnHelper<User>()

export function AdminDashboard() {
  const navigate = useNavigate()
  const [_selectedUser, setSelectedUser] = useState<User | null>(null)
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: 'User',
        cell: (info) => {
          const user = info.row.original
          return (
            <div className='flex items-center gap-3'>
              <div className='flex h-9 w-9 items-center justify-center rounded-full bg-muted'>
                <UserRound className='h-4 w-4' />
              </div>
              <div>
                <div className='text-sm font-medium'>{user.name}</div>
                <div className='text-xs text-muted-foreground'>
                  {user.email}
                </div>
              </div>
            </div>
          )
        },
      }),
      columnHelper.accessor('department', {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Department' />
        ),
      }),
      columnHelper.accessor('role', {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Role' />
        ),
        cell: (info) => <RoleBadge role={info.getValue()} />,
        filterFn: 'arrIncludesSome',
      }),
      columnHelper.accessor('status', {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: (info) => <StatusIndicator status={info.getValue()} />,
        filterFn: 'arrIncludesSome',
      }),
      columnHelper.display({
        id: 'actions',
        cell: ({ row }) => (
          <Button
            size='sm'
            variant='ghost'
            onClick={() => setSelectedUser(row.original)}
          >
            Edit
          </Button>
        ),
      }),
    ],
    [setSelectedUser]
  )

  const table = useReactTable({
    data: mockData.users,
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
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Admin Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>Admin Dashboard</h1>
        </div>
      </div>

      <div className='mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard
          label='Total Users'
          value={mockData.stats.totalUsers}
          sub='All registered users'
          icon={Users}
          color='blue'
        />
        <StatCard
          label='Active Users'
          value={mockData.stats.activeUsers}
          sub='Currently active'
          icon={CheckCircle2}
          color='green'
        />
        <StatCard
          label='Pending Approvals'
          value={mockData.stats.pendingApprovals}
          sub='Awaiting confirmation'
          icon={Clock}
          color='red'
        />
        <StatCard
          label='Coordinators'
          value={mockData.stats.coordinators}
          sub='Active coordinators'
          icon={Shield}
          color='purple'
        />
      </div>

      <div className='grid gap-4 lg:grid-cols-7'>
        <div className='space-y-4 overflow-x-scroll lg:col-span-4'>
          <Card>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <div>
                  <CardTitle>User Management</CardTitle>
                  <CardDescription>
                    Manage users and their roles in the system
                  </CardDescription>
                </div>
                <AddUserDialog />
              </div>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                <DataTableToolbar
                  table={table}
                  searchPlaceholder='Search by name...'
                  searchKey='name'
                  filters={[
                    {
                      columnId: 'role',
                      title: 'Role',
                      options: [
                        { label: 'Admin', value: 'ADMIN' },
                        { label: 'Coordinator', value: 'COORDINATOR' },
                        { label: 'Advisor', value: 'ADVISOR' },
                        { label: 'Student', value: 'STUDENT' },
                      ],
                    },
                    {
                      columnId: 'status',
                      title: 'Status',
                      options: [
                        { label: 'Active', value: 'active' },
                        { label: 'Pending', value: 'pending' },
                        { label: 'Inactive', value: 'inactive' },
                      ],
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
                              {header.isPlaceholder
                                ? null
                                : flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                  )}
                            </TableHead>
                          ))}
                        </TableRow>
                      ))}
                    </TableHeader>
                    <TableBody>
                      {table.getRowModel().rows.length ? (
                        table.getRowModel().rows.map((row) => (
                          <TableRow
                            key={row.id}
                            data-state={row.getIsSelected() && 'selected'}
                          >
                            {row.getVisibleCells().map((cell) => (
                              <TableCell key={cell.id}>
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext()
                                )}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell
                            colSpan={columns.length}
                            className='h-24 text-center'
                          >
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
        </div>

        <div className='space-y-4 lg:col-span-3'>
          <Card>
            <CardHeader>
              <CardTitle>Audit Logs</CardTitle>
              <CardDescription>Recent system activity</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                {mockData.auditLogs.map((log) => (
                  <div key={log.id} className='flex gap-3'>
                    <div className='flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-muted'>
                      <FileText className='h-4 w-4' />
                    </div>
                    <div className='flex-1'>
                      <div className='text-sm font-medium'>{log.action}</div>
                      <div className='text-xs text-muted-foreground'>
                        {log.user} → {log.target}
                      </div>
                    </div>
                    <div className='text-xs text-muted-foreground'>
                      {log.timestamp}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common administrative tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='grid grid-cols-2 gap-3'>
                <Button variant='outline' className='h-20 flex-col gap-2' onClick={() => navigate({ to: '/admin/rule-configuration' })}>
                  <Shield className='h-5 w-5' />
                  <span className='text-xs'>Rule Configuration</span>
                </Button>
                <Button variant='outline' className='h-20 flex-col gap-2' onClick={() => navigate({ to: '/admin/system-reports' })}>
                  <FileText className='h-5 w-5' />
                  <span className='text-xs'>System Reports</span>
                </Button>
                <Button variant='outline' className='h-20 flex-col gap-2' onClick={() => navigate({ to: '/admin/audit-logs' })}>
                  <CalendarClock className='h-5 w-5' />
                  <span className='text-xs'>Audit Logs</span>
                </Button>
                <Button variant='outline' className='h-20 flex-col gap-2' onClick={() => navigate({ to: '/admin/system-settings' })}>
                  <Building2 className='h-5 w-5' />
                  <span className='text-xs'>Settings</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
