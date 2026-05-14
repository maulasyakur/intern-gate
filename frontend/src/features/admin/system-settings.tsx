import { useState } from 'react'
import {
  Calendar,
  Lock,
  Megaphone,
  Pencil,
  Shield,
  UserRound,
} from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { SimpleTable } from '@/components/simple-table'

type AcademicPeriod = {
  id: number
  name: string
  startDate: string
  endDate: string
  isActive: boolean
}

type SystemSetting = {
  key: string
  label: string
  description: string
  type: 'toggle' | 'text'
  value: boolean | string
}

const mockPeriods: AcademicPeriod[] = [
  { id: 1, name: '2024-2025 Fall', startDate: '2024-09-16', endDate: '2025-01-12', isActive: false },
  { id: 2, name: '2024-2025 Spring', startDate: '2025-02-17', endDate: '2025-06-15', isActive: false },
  { id: 3, name: '2025-2026 Fall', startDate: '2025-09-15', endDate: '2026-01-11', isActive: true },
  { id: 4, name: '2025-2026 Spring', startDate: '2026-02-16', endDate: '2026-06-14', isActive: false },
  { id: 5, name: '2026-2027 Fall', startDate: '2026-09-14', endDate: '2027-01-10', isActive: false },
]

const mockSettings: SystemSetting[] = [
  { key: 'allowPublicFaq', label: 'Public FAQ Access', description: 'Allow unauthenticated users to view FAQ', type: 'toggle', value: false },
  { key: 'emailNotifications', label: 'System Email Notifications', description: 'Send email notifications for all system events', type: 'toggle', value: true },
  { key: 'maintenanceMode', label: 'Maintenance Mode', description: 'Disable all user access during maintenance', type: 'toggle', value: false },
  { key: 'supervisorTokenExpiry', label: 'Supervisor Token Expiry', description: 'Token validity duration in hours', type: 'text', value: '72' },
  { key: 'otpExpiryMinutes', label: 'OTP Expiry Duration', description: 'One-time password validity in minutes', type: 'text', value: '15' },
  { key: 'siteTitle', label: 'Site Title', description: 'The application name displayed in the browser tab', type: 'text', value: 'InternGate' },
]

function SectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType
  title: string
  description: string
}) {
  return (
    <div className='flex items-center gap-3 mb-4'>
      <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
        <Icon className='h-5 w-5 text-primary' />
      </div>
      <div>
        <h2 className='text-lg font-semibold'>{title}</h2>
        <p className='text-sm text-muted-foreground'>{description}</p>
      </div>
    </div>
  )
}

export function AdminSystemSettings() {
  const [periods, setPeriods] = useState<AcademicPeriod[]>(mockPeriods)
  const [settings, setSettings] = useState<SystemSetting[]>(mockSettings)
  const [_editingPeriod, setEditingPeriod] = useState<AcademicPeriod | null>(null)
  const [_periodDialogOpen, _setPeriodDialogOpen] = useState(false)

  const handleTogglePeriod = (id: number) => {
    setPeriods((prev) =>
      prev.map((p) => ({ ...p, isActive: p.id === id }))
    )
    const period = periods.find((p) => p.id === id)
    toast.success(`Active period set to "${period?.name}" (mock)`)
  }

  const handleToggleSetting = (key: string) => {
    setSettings((prev) =>
      prev.map((s) =>
        s.key === key && s.type === 'toggle'
          ? { ...s, value: !s.value }
          : s
      )
    )
    const setting = settings.find((s) => s.key === key)
    toast.success(`"${setting?.label}" ${(setting?.value) ? 'disabled' : 'enabled'} (mock)`)
  }

  return (
    <>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <p className='text-sm text-muted-foreground'>Admin Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>System Settings</h1>
        </div>
      </div>

      <div className='space-y-6'>
        <Card>
          <CardHeader>
            <SectionHeader icon={Calendar} title='Academic Periods' description='Activate and manage academic semesters' />
          </CardHeader>
          <CardContent>
            <SimpleTable
              data={periods}
              rowKey='id'
              columns={[
                {
                  header: 'Period',
                  cell: (p: AcademicPeriod) => <span className='font-medium'>{p.name}</span>,
                },
                {
                  header: 'Start Date',
                  className: 'text-muted-foreground',
                  cell: (p: AcademicPeriod) => format(parseISO(p.startDate), 'MMM d, yyyy'),
                },
                {
                  header: 'End Date',
                  className: 'text-muted-foreground',
                  cell: (p: AcademicPeriod) => format(parseISO(p.endDate), 'MMM d, yyyy'),
                },
                {
                  header: 'Status',
                  cell: (p: AcademicPeriod) => (
                    <Badge variant={p.isActive ? 'default' : 'secondary'}>
                      {p.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  ),
                },
                {
                  header: '',
                  cell: (p: AcademicPeriod) => (
                    <div className='flex gap-2'>
                      {!p.isActive && (
                        <Button
                          size='sm'
                          variant='outline'
                          onClick={() => handleTogglePeriod(p.id)}
                        >
                          Activate
                        </Button>
                      )}
                      <Button
                        size='sm'
                        variant='ghost'
                        onClick={() => {
                          setEditingPeriod(p)
                          _setPeriodDialogOpen(true)
                        }}
                      >
                        <Pencil className='h-4 w-4' />
                      </Button>
                    </div>
                  ),
                },
              ]}
            />
            <p className='mt-3 text-xs text-muted-foreground'>
              Only one period can be active at a time. Switching activates the selected period and deactivates the current one.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionHeader icon={Shield} title='General Settings' description='System-wide configuration options' />
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {settings.map((setting) => (
                <div
                  key={setting.key}
                  className='flex items-center justify-between border-b border-border/50 pb-3 last:border-0 last:pb-0'
                >
                  <div className='space-y-0.5'>
                    <div className='text-sm font-medium'>{setting.label}</div>
                    <div className='text-xs text-muted-foreground'>{setting.description}</div>
                  </div>
                  {setting.type === 'toggle' ? (
                    <Switch
                      checked={setting.value as boolean}
                      onCheckedChange={() => handleToggleSetting(setting.key)}
                    />
                  ) : (
                    <div className='flex items-center gap-2'>
                      <span className='text-sm font-medium'>{String(setting.value)}</span>
                      <Button
                        variant='ghost'
                        size='icon'
                        className='h-7 w-7'
                        onClick={() => toast.info('Edit feature coming soon')}
                      >
                        <Pencil className='h-3.5 w-3.5' />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionHeader icon={Megaphone} title='Content Management' description='Manage system-wide content' />
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 sm:grid-cols-2'>
              <Button
                variant='outline'
                className='h-24 flex-col items-start gap-2 p-4'
                onClick={() => toast.info('Navigate to FAQ panel (mock)')}
              >
                <div className='flex items-center gap-2'>
                  <Megaphone className='h-5 w-5 text-primary' />
                  <span className='font-medium'>FAQ & Announcements</span>
                </div>
                <span className='text-xs text-muted-foreground'>
                  Manage FAQ entries and system announcements
                </span>
              </Button>
              <Button
                variant='outline'
                className='h-24 flex-col items-start gap-2 p-4'
                onClick={() => toast.info('Navigate to user management (mock)')}
              >
                <div className='flex items-center gap-2'>
                  <UserRound className='h-5 w-5 text-primary' />
                  <span className='font-medium'>User Management</span>
                </div>
                <span className='text-xs text-muted-foreground'>
                  Create, edit, and manage user accounts
                </span>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionHeader icon={Lock} title='Security' description='Security and access control settings' />
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              <div className='flex items-center justify-between border-b border-border/50 pb-3'>
                <div className='space-y-0.5'>
                  <div className='text-sm font-medium'>Session Timeout</div>
                  <div className='text-xs text-muted-foreground'>Automatically log out inactive users after</div>
                </div>
                <Button variant='ghost' size='sm' className='gap-2' onClick={() => toast.info('Edit feature coming soon')}>
                  <span className='font-medium'>60 min</span>
                  <Pencil className='h-3 w-3' />
                </Button>
              </div>
              <div className='flex items-center justify-between border-b border-border/50 pb-3'>
                <div className='space-y-0.5'>
                  <div className='text-sm font-medium'>Max Login Attempts</div>
                  <div className='text-xs text-muted-foreground'>Lock account after failed attempts</div>
                </div>
                <Button variant='ghost' size='sm' className='gap-2' onClick={() => toast.info('Edit feature coming soon')}>
                  <span className='font-medium'>5</span>
                  <Pencil className='h-3 w-3' />
                </Button>
              </div>
              <div className='flex items-center justify-between'>
                <div className='space-y-0.5'>
                  <div className='text-sm font-medium'>Password Policy</div>
                  <div className='text-xs text-muted-foreground'>Min 8 chars, 1 uppercase, 1 number</div>
                </div>
                <Badge variant='outline' className='text-xs'>Active</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
