import { useMemo, useState } from 'react'
import {
  Ban,
  CheckCircle2,
  MoreHorizontal,
  Pencil,
  Plus,
  UserRound,
  Users,
  XCircle,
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { StatCard } from '@/components/stat-card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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

type UserRole = 'STUDENT' | 'COORDINATOR' | 'ADVISOR' | 'ADMIN'
type UserStatus = 'active' | 'inactive' | 'pending'

const mockUsers = [
  { id: 1, name: 'Admin User', email: 'admin@cs.hacettepe.edu.tr', role: 'ADMIN' as UserRole, department: 'Computer Engineering', status: 'active' as UserStatus, lastActive: '28 Apr 2026' },
  { id: 2, name: 'John Coordinator', email: 'coordinator@cs.hacettepe.edu.tr', role: 'COORDINATOR' as UserRole, department: 'Computer Engineering', status: 'active' as UserStatus, lastActive: '27 Apr 2026' },
  { id: 3, name: 'Sarah Advisor', email: 'advisor@cs.hacettepe.edu.tr', role: 'ADVISOR' as UserRole, department: 'Computer Engineering', status: 'active' as UserStatus, lastActive: '26 Apr 2026' },
  { id: 4, name: 'Gordon Freeman', email: 'g-freeman@cs.hacettepe.edu.tr', role: 'STUDENT' as UserRole, department: 'Computer Engineering', status: 'active' as UserStatus, lastActive: '28 Apr 2026' },
  { id: 5, name: 'Alyx Vance', email: 'alyx.vance@cs.hacettepe.edu.tr', role: 'STUDENT' as UserRole, department: 'Computer Engineering', status: 'active' as UserStatus, lastActive: '27 Apr 2026' },
  { id: 6, name: 'Eli Maxwell', email: 'eli.maxwell@cs.hacettepe.edu.tr', role: 'STUDENT' as UserRole, department: 'Electrical Engineering', status: 'inactive' as UserStatus, lastActive: '15 Mar 2026' },
  { id: 7, name: 'Isaac Kleiner', email: 'isaac.kleiner@cs.hacettepe.edu.tr', role: 'ADVISOR' as UserRole, department: 'Computer Engineering', status: 'active' as UserStatus, lastActive: '25 Apr 2026' },
  { id: 8, name: 'Wallace Breen', email: 'walter.breen@cs.hacettepe.edu.tr', role: 'COORDINATOR' as UserRole, department: 'Computer Engineering', status: 'active' as UserStatus, lastActive: '26 Apr 2026' },
  { id: 9, name: 'Judith Mossman', email: 'judith.mossman@cs.hacettepe.edu.tr', role: 'STUDENT' as UserRole, department: 'Computer Engineering', status: 'pending' as UserStatus, lastActive: '-' },
  { id: 10, name: 'Barney Calhoun', email: 'barney.calhoun@cs.hacettepe.edu.tr', role: 'STUDENT' as UserRole, department: 'Computer Engineering', status: 'active' as UserStatus, lastActive: '24 Apr 2026' },
  { id: 11, name: 'Arne Magnusson', email: 'arne.magnusson@cs.hacettepe.edu.tr', role: 'ADVISOR' as UserRole, department: 'Electrical Engineering', status: 'active' as UserStatus, lastActive: '23 Apr 2026' },
  { id: 12, name: 'Odessa Cubbage', email: 'odessa.cubbage@cs.hacettepe.edu.tr', role: 'STUDENT' as UserRole, department: 'Computer Engineering', status: 'inactive' as UserStatus, lastActive: '10 Feb 2026' },
  { id: 13, name: 'Richard Keller', email: 'richard.keller@cs.hacettepe.edu.tr', role: 'STUDENT' as UserRole, department: 'Computer Engineering', status: 'active' as UserStatus, lastActive: '28 Apr 2026' },
  { id: 14, name: 'Gina Cross', email: 'gina.cross@cs.hacettepe.edu.tr', role: 'STUDENT' as UserRole, department: 'Computer Engineering', status: 'pending' as UserStatus, lastActive: '-' },
  { id: 15, name: 'Colette Green', email: 'colette.green@cs.hacettepe.edu.tr', role: 'STUDENT' as UserRole, department: 'Electrical Engineering', status: 'active' as UserStatus, lastActive: '22 Apr 2026' },
  { id: 16, name: 'Rosenberg', email: 'rosenberg@cs.hacettepe.edu.tr', role: 'COORDINATOR' as UserRole, department: 'Computer Engineering', status: 'active' as UserStatus, lastActive: '20 Apr 2026' },
]

type User = (typeof mockUsers)[0]

function RoleBadge({ role }: { role: UserRole }) {
  const roleClasses = {
    ADMIN: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
    COORDINATOR: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    ADVISOR: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
    STUDENT: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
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

function AddUserDialog({ onAdd }: { onAdd: (user: User) => void }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<UserRole>('STUDENT')
  const [department, setDepartment] = useState('')

  const handleSubmit = () => {
    if (!name.trim() || !email.trim()) {
      toast.error('Name and email are required')
      return
    }
    onAdd({
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
      role,
      department: department.trim() || 'Computer Engineering',
      status: 'pending',
      lastActive: '-',
    })
    setName('')
    setEmail('')
    setRole('STUDENT')
    setDepartment('')
    setOpen(false)
    toast.success('User created (mock)')
  }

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
            <Input id='name' value={name} onChange={(e) => setName(e.target.value)} placeholder='Enter full name' />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='email'>Email</Label>
            <Input id='email' value={email} onChange={(e) => setEmail(e.target.value)} type='email' placeholder='user@cs.hacettepe.edu.tr' />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='role'>Role</Label>
            <Select value={role} onValueChange={(v: UserRole) => setRole(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='STUDENT'>Student</SelectItem>
                <SelectItem value='COORDINATOR'>Coordinator</SelectItem>
                <SelectItem value='ADVISOR'>Advisor</SelectItem>
                <SelectItem value='ADMIN'>Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='department'>Department</Label>
            <Input id='department' value={department} onChange={(e) => setDepartment(e.target.value)} placeholder='Computer Engineering' />
          </div>
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit}>Create User</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function EditUserDialog({
  user,
  open,
  onOpenChange,
  onSave,
}: {
  user: User | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (user: User) => void
}) {
  const [name, setName] = useState(user?.name ?? '')
  const [role, setRole] = useState<UserRole>(user?.role ?? 'STUDENT')
  const [department, setDepartment] = useState(user?.department ?? '')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent key={user?.id ?? 'edit'}>
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>Update user details and role.</DialogDescription>
        </DialogHeader>
        <div className='grid gap-4 py-4'>
          <div className='grid gap-2'>
            <Label>Email</Label>
            <Input value={user?.email ?? ''} disabled className='bg-muted' />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='edit-name'>Full Name</Label>
            <Input id='edit-name' value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='edit-role'>Role</Label>
            <Select value={role} onValueChange={(v: UserRole) => setRole(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='STUDENT'>Student</SelectItem>
                <SelectItem value='COORDINATOR'>Coordinator</SelectItem>
                <SelectItem value='ADVISOR'>Advisor</SelectItem>
                <SelectItem value='ADMIN'>Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='edit-dept'>Department</Label>
            <Input id='edit-dept' value={department} onChange={(e) => setDepartment(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => {
            if (user) {
              onSave({ ...user, name: name.trim(), role, department: department.trim() })
              onOpenChange(false)
              toast.success('User updated (mock)')
            }
          }}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const columnHelper = createColumnHelper<User>()

export function AdminUserManagement() {
  const [users, setUsers] = useState<User[]>(mockUsers)
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [editUser, setEditUser] = useState<User | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)

  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter((u) => u.status === 'active').length,
    pending: users.filter((u) => u.status === 'pending').length,
    inactive: users.filter((u) => u.status === 'inactive').length,
  }), [users])

  const handleAddUser = (newUser: User) => {
    setUsers((prev) => [...prev, newUser])
  }

  const handleEditUser = (updated: User) => {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
  }

  const handleToggleStatus = (user: User) => {
    const newStatus = user.status === 'active' ? 'inactive' : 'active'
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, status: newStatus } : u)))
    toast.success(`User ${newStatus === 'active' ? 'activated' : 'deactivated'} (mock)`)
  }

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
                <div className='text-xs text-muted-foreground'>{user.email}</div>
              </div>
            </div>
          )
        },
      }),
      columnHelper.accessor('department', {
        header: ({ column }) => <DataTableColumnHeader column={column} title='Department' />,
      }),
      columnHelper.accessor('role', {
        header: ({ column }) => <DataTableColumnHeader column={column} title='Role' />,
        cell: (info) => <RoleBadge role={info.getValue()} />,
        filterFn: 'arrIncludesSome',
      }),
      columnHelper.accessor('status', {
        header: ({ column }) => <DataTableColumnHeader column={column} title='Status' />,
        cell: (info) => <StatusIndicator status={info.getValue()} />,
        filterFn: 'arrIncludesSome',
      }),
      columnHelper.accessor('lastActive', {
        header: ({ column }) => <DataTableColumnHeader column={column} title='Last Active' />,
      }),
      columnHelper.display({
        id: 'actions',
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='icon' className='h-8 w-8'>
                <MoreHorizontal className='h-4 w-4' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem onClick={() => {
                setEditUser(row.original)
                setEditDialogOpen(true)
              }}>
                <Pencil className='mr-2 h-4 w-4' />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleToggleStatus(row.original)}
                className={row.original.status === 'active' ? 'text-destructive' : 'text-green-600'}
              >
                {row.original.status === 'active' ? (
                  <><Ban className='mr-2 h-4 w-4' />Deactivate</>
                ) : (
                  <><CheckCircle2 className='mr-2 h-4 w-4' />Activate</>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      }),
    ],
    []
  )

  const table = useReactTable({
    data: users,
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
          <h1 className='text-2xl font-bold tracking-tight'>User Management</h1>
        </div>
      </div>

      <div className='mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard label='Total Users' value={stats.total} sub='All registered users' icon={Users} color='blue' />
        <StatCard label='Active Users' value={stats.active} sub='Currently active' icon={CheckCircle2} color='green' />
        <StatCard label='Pending' value={stats.pending} sub='Awaiting confirmation' icon={XCircle} color='red' />
        <StatCard label='Inactive' value={stats.inactive} sub='Deactivated accounts' icon={Ban} color='amber' />
      </div>

      <Card>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <div>
              <CardTitle>All Users</CardTitle>
              <CardDescription>Manage users, roles, and account status</CardDescription>
            </div>
            <AddUserDialog onAdd={handleAddUser} />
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

      <EditUserDialog
        user={editUser}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSave={handleEditUser}
      />
    </>
  )
}
