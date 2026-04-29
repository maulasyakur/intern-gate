import { useState } from 'react'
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

function StatCard({
  label,
  value,
  sub,
  color,
}: {
  label: string
  value: number
  sub: string
  color: 'red' | 'blue' | 'green' | 'purple'
}) {
  const colorClasses = {
    red: 'bg-red-100 dark:bg-red-950 text-red-600',
    blue: 'bg-blue-100 dark:bg-blue-950 text-blue-600',
    green: 'bg-green-100 dark:bg-green-950 text-green-600',
    purple: 'bg-purple-100 dark:bg-purple-950 text-purple-600',
  }

  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <CardTitle className='text-sm font-medium'>{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`inline-flex rounded-lg p-2 ${colorClasses[color]}`}>
          {color === 'red' && <Clock className='h-4 w-4' />}
          {color === 'blue' && <Users className='h-4 w-4' />}
          {color === 'green' && <CheckCircle2 className='h-4 w-4' />}
          {color === 'purple' && <Shield className='h-4 w-4' />}
        </div>
        <div className='mt-3 text-2xl font-bold'>{value}</div>
        <p className='text-xs text-muted-foreground'>{sub}</p>
      </CardContent>
    </Card>
  )
}

function RoleBadge({ role }: { role: UserRole }) {
  const roleClasses = {
    ADMIN: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
    COORDINATOR: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    ADVISOR: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
    STUDENT: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  }

  return (
    <Badge className={roleClasses[role]}>{role}</Badge>
  )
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

function UserRow({
  user,
  onEdit,
}: {
  user: (typeof mockData.users)[0]
  onEdit: (user: typeof mockData.users[0]) => void
}) {
  return (
    <div className='grid grid-cols-5 items-center gap-4 border-b border-border/50 py-3 last:border-0 hover:bg-muted/50'>
      <div className='flex items-center gap-3'>
        <div className='flex h-9 w-9 items-center justify-center rounded-full bg-muted'>
          <UserRound className='h-4 w-4' />
        </div>
        <div>
          <div className='text-sm font-medium'>{user.name}</div>
          <div className='text-xs text-muted-foreground'>{user.email}</div>
        </div>
      </div>
      <div className='text-sm text-muted-foreground'>{user.department}</div>
      <RoleBadge role={user.role} />
      <StatusIndicator status={user.status} />
      <Button size='sm' variant='ghost' onClick={() => onEdit(user)}>
        Edit
      </Button>
    </div>
  )
}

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
            <select className='flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'>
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

export function AdminDashboard() {
  const [selectedUser, setSelectedUser] = useState<typeof mockData.users[0] | null>(null)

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
          color='blue'
        />
        <StatCard
          label='Active Users'
          value={mockData.stats.activeUsers}
          sub='Currently active'
          color='green'
        />
        <StatCard
          label='Pending Approvals'
          value={mockData.stats.pendingApprovals}
          sub='Awaiting confirmation'
          color='red'
        />
        <StatCard
          label='Coordinators'
          value={mockData.stats.coordinators}
          sub='Active coordinators'
          color='purple'
        />
      </div>

      <div className='grid gap-4 lg:grid-cols-7'>
        <div className='space-y-4 lg:col-span-4'>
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
              <div className='rounded-lg border'>
                <div className='grid grid-cols-5 gap-4 border-b bg-muted/50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  <div>User</div>
                  <div>Department</div>
                  <div>Role</div>
                  <div>Status</div>
                  <div></div>
                </div>
                {mockData.users.map((user) => (
                  <UserRow
                    key={user.id}
                    user={user}
                    onEdit={setSelectedUser}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='space-y-4 lg:col-span-3'>
          <Card>
            <CardHeader>
              <CardTitle>Audit Logs</CardTitle>
              <CardDescription>
                Recent system activity
              </CardDescription>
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
              <CardDescription>
                Common administrative tasks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='grid grid-cols-2 gap-3'>
                <Button variant='outline' className='h-20 flex-col gap-2'>
                  <Shield className='h-5 w-5' />
                  <span className='text-xs'>Rule Configuration</span>
                </Button>
                <Button variant='outline' className='h-20 flex-col gap-2'>
                  <FileText className='h-5 w-5' />
                  <span className='text-xs'>System Reports</span>
                </Button>
                <Button variant='outline' className='h-20 flex-col gap-2'>
                  <CalendarClock className='h-5 w-5' />
                  <span className='text-xs'>Audit Logs</span>
                </Button>
                <Button variant='outline' className='h-20 flex-col gap-2'>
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