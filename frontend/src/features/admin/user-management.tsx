import { useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Ban,
  CheckCircle2,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  UserRound,
  Users,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { $api } from '@/lib/api'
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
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
import { Checkbox } from '@/components/ui/checkbox'

type UserRole = 'STUDENT' | 'COORDINATOR' | 'ADVISOR' | 'ADMIN'

type User = {
  id: number
  firstName: string
  lastName: string
  email: string
  role: UserRole
  createdAt: string
  mustChangePassword: boolean
  studentNumber?: string
  academicYear?: number
  isEligible?: boolean
}

type CreateUserForm = {
  firstName: string
  lastName: string
  email: string
  role: UserRole
  studentNumber?: string
  academicYear?: number
  isEligible?: boolean
}

type UpdateUserForm = {
  firstName: string
  lastName: string
  email: string
  role: UserRole
  studentNumber?: string
  academicYear?: number
  isEligible?: boolean
}

const columnHelper = createColumnHelper<User>()

function RoleBadge({ role }: { role: UserRole }) {
  const roleClasses = {
    ADMIN: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
    COORDINATOR: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    ADVISOR: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
    STUDENT: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  }
  return <Badge className={roleClasses[role]}>{role}</Badge>
}

function AddUserDialog() {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<CreateUserForm>({
    firstName: '',
    lastName: '',
    email: '',
    role: 'STUDENT',
    academicYear: 1,
    isEligible: false,
  })

  const createMutation = useMutation({
    mutationFn: async (data: CreateUserForm) => {
      const { data: response, error } = await $api.POST('/api/v1/admin/users', {
        body: data,
      })
      if (error) throw error
      return response
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      toast.success('User created successfully. Welcome email sent with temporary password.')
      setForm({
        firstName: '',
        lastName: '',
        email: '',
        role: 'STUDENT',
        academicYear: 1,
        isEligible: false,
      })
      setOpen(false)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create user')
    },
  })

  const handleSubmit = () => {
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim()) {
      toast.error('First name, last name, and email are required')
      return
    }

    if (form.role === 'STUDENT' && !form.studentNumber?.trim()) {
      toast.error('Student number is required for students')
      return
    }

    createMutation.mutate(form)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className='mr-2 h-4 w-4' />
          Add User
        </Button>
      </DialogTrigger>
      <DialogContent className='max-w-md'>
        <DialogHeader>
          <DialogTitle>Add New User</DialogTitle>
          <DialogDescription>
            Create a new user account. A temporary password will be sent to their email.
          </DialogDescription>
        </DialogHeader>
        <div className='grid gap-4 py-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='grid gap-2'>
              <Label htmlFor='firstName'>First Name</Label>
              <Input
                id='firstName'
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                placeholder='John'
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='lastName'>Last Name</Label>
              <Input
                id='lastName'
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                placeholder='Doe'
              />
            </div>
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='email'>Email</Label>
            <Input
              id='email'
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              type='email'
              placeholder='user@cs.hacettepe.edu.tr'
            />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='role'>Role</Label>
            <Select
              value={form.role}
              onValueChange={(v: UserRole) => setForm({ ...form, role: v })}
            >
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

          {form.role === 'STUDENT' && (
            <>
              <div className='grid gap-2'>
                <Label htmlFor='studentNumber'>Student Number</Label>
                <Input
                  id='studentNumber'
                  value={form.studentNumber || ''}
                  onChange={(e) => setForm({ ...form, studentNumber: e.target.value })}
                  placeholder='b21xxxxxxx'
                />
              </div>
              <div className='grid gap-2'>
                <Label htmlFor='academicYear'>Academic Year</Label>
                <Select
                  value={String(form.academicYear || 1)}
                  onValueChange={(v) => setForm({ ...form, academicYear: parseInt(v) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='1'>1st Year</SelectItem>
                    <SelectItem value='2'>2nd Year</SelectItem>
                    <SelectItem value='3'>3rd Year</SelectItem>
                    <SelectItem value='4'>4th Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='flex items-center gap-2'>
                <Checkbox
                  id='isEligible'
                  checked={form.isEligible || false}
                  onCheckedChange={(checked) =>
                    setForm({ ...form, isEligible: checked === true })
                  }
                />
                <Label htmlFor='isEligible' className='cursor-pointer'>
                  Eligible for internship
                </Label>
              </div>
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Creating...' : 'Create User'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function EditUserDialog({
  user,
  open,
  onOpenChange,
}: {
  user: User | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState<UpdateUserForm>({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    role: user?.role || 'STUDENT',
    studentNumber: user?.studentNumber,
    academicYear: user?.academicYear,
    isEligible: user?.isEligible,
  })

  // Update form when user changes
  useState(() => {
    if (user) {
      setForm({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        studentNumber: user.studentNumber,
        academicYear: user.academicYear,
        isEligible: user.isEligible,
      })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async (data: UpdateUserForm) => {
      if (!user) return
      const { data: response, error } = await $api.PUT('/api/v1/admin/users/{id}', {
        params: { path: { id: user.id } },
        body: data,
      })
      if (error) throw error
      return response
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      toast.success('User updated successfully')
      onOpenChange(false)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update user')
    },
  })

  const handleSubmit = () => {
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim()) {
      toast.error('First name, last name, and email are required')
      return
    }

    if (form.role === 'STUDENT' && !form.studentNumber?.trim()) {
      toast.error('Student number is required for students')
      return
    }

    updateMutation.mutate(form)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-md'>
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>Update user information and settings.</DialogDescription>
        </DialogHeader>
        <div className='grid gap-4 py-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='grid gap-2'>
              <Label htmlFor='edit-firstName'>First Name</Label>
              <Input
                id='edit-firstName'
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='edit-lastName'>Last Name</Label>
              <Input
                id='edit-lastName'
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />
            </div>
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='edit-email'>Email</Label>
            <Input
              id='edit-email'
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              type='email'
            />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='edit-role'>Role</Label>
            <Select
              value={form.role}
              onValueChange={(v: UserRole) => setForm({ ...form, role: v })}
            >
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

          {form.role === 'STUDENT' && (
            <>
              <div className='grid gap-2'>
                <Label htmlFor='edit-studentNumber'>Student Number</Label>
                <Input
                  id='edit-studentNumber'
                  value={form.studentNumber || ''}
                  onChange={(e) => setForm({ ...form, studentNumber: e.target.value })}
                />
              </div>
              <div className='grid gap-2'>
                <Label htmlFor='edit-academicYear'>Academic Year</Label>
                <Select
                  value={String(form.academicYear || 1)}
                  onValueChange={(v) => setForm({ ...form, academicYear: parseInt(v) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='1'>1st Year</SelectItem>
                    <SelectItem value='2'>2nd Year</SelectItem>
                    <SelectItem value='3'>3rd Year</SelectItem>
                    <SelectItem value='4'>4th Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='flex items-center gap-2'>
                <Checkbox
                  id='edit-isEligible'
                  checked={form.isEligible || false}
                  onCheckedChange={(checked) =>
                    setForm({ ...form, isEligible: checked === true })
                  }
                />
                <Label htmlFor='edit-isEligible' className='cursor-pointer'>
                  Eligible for internship
                </Label>
              </div>
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function UserManagement() {
  const queryClient = useQueryClient()
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [editUser, setEditUser] = useState<User | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteUser, setDeleteUser] = useState<User | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  // Fetch users
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: async () => {
      const { data, error } = await $api.GET('/api/v1/admin/users')
      if (error) throw error
      return data || []
    },
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (userId: number) => {
      const { error } = await $api.DELETE('/api/v1/admin/users/{id}', {
        params: { path: { id: userId } },
      })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      toast.success('User deleted successfully')
      setDeleteDialogOpen(false)
      setDeleteUser(null)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete user')
    },
  })

  const handleDelete = () => {
    if (deleteUser) {
      deleteMutation.mutate(deleteUser.id)
    }
  }

  const stats = useMemo(() => {
    const total = users.length
    const byRole = users.reduce(
      (acc, user) => {
        acc[user.role] = (acc[user.role] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )
    return {
      total,
      students: byRole.STUDENT || 0,
      coordinators: byRole.COORDINATOR || 0,
      advisors: byRole.ADVISOR || 0,
      admins: byRole.ADMIN || 0,
    }
  }, [users])

  const columns = useMemo(
    () => [
      columnHelper.accessor('firstName', {
        header: 'User',
        cell: (info) => {
          const user = info.row.original
          return (
            <div className='flex items-center gap-3'>
              <div className='flex h-9 w-9 items-center justify-center rounded-full bg-muted'>
                <UserRound className='h-4 w-4' />
              </div>
              <div>
                <div className='text-sm font-medium'>
                  {user.firstName} {user.lastName}
                </div>
                <div className='text-xs text-muted-foreground'>{user.email}</div>
                {user.studentNumber && (
                  <div className='text-xs text-muted-foreground'>{user.studentNumber}</div>
                )}
              </div>
            </div>
          )
        },
      }),
      columnHelper.accessor('role', {
        header: ({ column }) => <DataTableColumnHeader column={column} title='Role' />,
        cell: (info) => <RoleBadge role={info.getValue()} />,
        filterFn: 'arrIncludesSome',
      }),
      columnHelper.accessor('academicYear', {
        header: ({ column }) => <DataTableColumnHeader column={column} title='Year' />,
        cell: (info) => {
          const year = info.getValue()
          return year ? <span className='text-sm'>{year}</span> : <span className='text-sm text-muted-foreground'>—</span>
        },
      }),
      columnHelper.accessor('createdAt', {
        header: ({ column }) => <DataTableColumnHeader column={column} title='Created' />,
        cell: (info) => {
          const date = new Date(info.getValue())
          return <span className='text-sm'>{date.toLocaleDateString()}</span>
        },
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
              <DropdownMenuItem
                onClick={() => {
                  setEditUser(row.original)
                  setEditDialogOpen(true)
                }}
              >
                <Pencil className='mr-2 h-4 w-4' />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  setDeleteUser(row.original)
                  setDeleteDialogOpen(true)
                }}
                className='text-destructive'
              >
                <Trash2 className='mr-2 h-4 w-4' />
                Delete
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

  if (isLoading) {
    return <div className='p-8 text-center'>Loading users...</div>
  }

  return (
    <>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <p className='text-sm text-muted-foreground'>Admin Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>User Management</h1>
        </div>
      </div>

      <div className='mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard
          label='Total Users'
          value={stats.total}
          sub='All registered users'
          icon={Users}
          color='blue'
        />
        <StatCard
          label='Students'
          value={stats.students}
          sub='Student accounts'
          icon={CheckCircle2}
          color='purple'
        />
        <StatCard
          label='Staff'
          value={stats.coordinators + stats.advisors}
          sub='Coordinators & Advisors'
          icon={XCircle}
          color='green'
        />
        <StatCard
          label='Admins'
          value={stats.admins}
          sub='Administrator accounts'
          icon={Ban}
          color='red'
        />
      </div>

      <Card>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <div>
              <CardTitle>All Users</CardTitle>
              <CardDescription>Manage users, roles, and account status</CardDescription>
            </div>
            <AddUserDialog />
          </div>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <DataTableToolbar
              table={table}
              searchPlaceholder='Search by name...'
              searchKey='firstName'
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
                            : flexRender(header.column.columnDef.header, header.getContext())}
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
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {deleteUser?.firstName} {deleteUser?.lastName}? This
              action cannot be undone and will permanently remove their account and all associated
              data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete User'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
