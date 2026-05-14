import { useState } from 'react'
import {
  CalendarCheck,
  Clock,
  Gavel,
  Pencil,
  Save,
  SlidersHorizontal,
  Users,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

type RuleConfig = {
  bbm325MinDays: number
  bbm425MinDays: number
  semesterGapEnabled: boolean
  gapSemesters: number
  reportDeadlineOffsetDays: number
  maxConcurrentInternships: number
  academicYearValidation: boolean
  firstYearBlock: boolean
  duplicateOrgBlock: boolean
  maxRevisionAttempts: number
}

const defaultConfig: RuleConfig = {
  bbm325MinDays: 90,
  bbm425MinDays: 20,
  semesterGapEnabled: true,
  gapSemesters: 2,
  reportDeadlineOffsetDays: 30,
  maxConcurrentInternships: 1,
  academicYearValidation: true,
  firstYearBlock: true,
  duplicateOrgBlock: true,
  maxRevisionAttempts: 3,
}

function ConfigCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <Card>
      <CardHeader className='pb-3'>
        <div className='flex items-center gap-3'>
          <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
            <Icon className='h-5 w-5 text-primary' />
          </div>
          <div>
            <CardTitle className='text-base'>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function NumericEditDialog({
  open,
  onOpenChange,
  label,
  value,
  onSave,
  suffix,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  label: string
  value: number
  onSave: (v: number) => void
  suffix?: string
}) {
  const [localValue, setLocalValue] = useState(String(value))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit {label}</DialogTitle>
          <DialogDescription>Update the rule parameter value.</DialogDescription>
        </DialogHeader>
        <div className='py-4'>
          <Label>{label}</Label>
          <div className='mt-2 flex items-center gap-2'>
            <Input
              type='number'
              value={localValue}
              onChange={(e) => setLocalValue(e.target.value)}
            />
            {suffix && <span className='text-sm text-muted-foreground'>{suffix}</span>}
          </div>
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => {
            const num = parseInt(localValue, 10)
            if (isNaN(num) || num < 1) {
              toast.error('Value must be a positive number')
              return
            }
            onSave(num)
            onOpenChange(false)
            toast.success(`${label} updated (mock)`)
          }}><Save className='mr-2 h-4 w-4' />Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function AdminRuleConfiguration() {
  const [config, setConfig] = useState<RuleConfig>(defaultConfig)
  const [editField, setEditField] = useState<{ label: string; key: keyof RuleConfig; suffix?: string } | null>(null)
  const [editOpen, setEditOpen] = useState(false)

  const handleNumericSave = (key: keyof RuleConfig) => (value: number) => {
    setConfig((prev) => ({ ...prev, [key]: value }))
  }

  const handleToggle = (key: keyof RuleConfig) => {
    setConfig((prev) => ({ ...prev, [key]: !prev[key] }))
    toast.success('Rule toggled (mock)')
  }

  return (
    <>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <p className='text-sm text-muted-foreground'>Admin Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>Rule Configuration</h1>
        </div>
        <Badge variant='outline' className='gap-1 text-sm'>
          <SlidersHorizontal className='h-3.5 w-3.5' />
          10 parameters
        </Badge>
      </div>

      <div className='grid gap-4 md:grid-cols-2'>
        <ConfigCard icon={Clock} title='Minimum Duration' description='Minimum working days required per internship type'>
          <div className='space-y-3'>
            <div className='flex items-center justify-between'>
              <span className='text-sm'>BBM325</span>
              <Button variant='ghost' size='sm' className='gap-2' onClick={() => {
                setEditField({ label: 'BBM325 Min Days', key: 'bbm325MinDays', suffix: 'days' })
                setEditOpen(true)
              }}>
                <span className='font-medium'>{config.bbm325MinDays}</span>
                <Pencil className='h-3 w-3' />
              </Button>
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm'>BBM425</span>
              <Button variant='ghost' size='sm' className='gap-2' onClick={() => {
                setEditField({ label: 'BBM425 Min Days', key: 'bbm425MinDays', suffix: 'days' })
                setEditOpen(true)
              }}>
                <span className='font-medium'>{config.bbm425MinDays}</span>
                <Pencil className='h-3 w-3' />
              </Button>
            </div>
          </div>
        </ConfigCard>

        <ConfigCard icon={Gavel} title='Semester Gap Rule' description='Enforce minimum gap between internship semesters'>
          <div className='space-y-3'>
            <div className='flex items-center justify-between'>
              <span className='text-sm'>Enforce gap rule</span>
              <Switch checked={config.semesterGapEnabled} onCheckedChange={() => handleToggle('semesterGapEnabled')} />
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm'>Minimum gap</span>
              <Button variant='ghost' size='sm' className='gap-2' onClick={() => {
                setEditField({ label: 'Gap Semesters', key: 'gapSemesters', suffix: 'semesters' })
                setEditOpen(true)
              }}>
                <span className='font-medium'>{config.gapSemesters}</span>
                <Pencil className='h-3 w-3' />
              </Button>
            </div>
          </div>
        </ConfigCard>

        <ConfigCard icon={CalendarCheck} title='Report Deadlines' description='Submission deadline policy for internship reports'>
          <div className='space-y-3'>
            <div className='flex items-center justify-between'>
              <span className='text-sm'>Deadline offset (after course end)</span>
              <Button variant='ghost' size='sm' className='gap-2' onClick={() => {
                setEditField({ label: 'Report Deadline Offset', key: 'reportDeadlineOffsetDays', suffix: 'days' })
                setEditOpen(true)
              }}>
                <span className='font-medium'>{config.reportDeadlineOffsetDays}</span>
                <Pencil className='h-3 w-3' />
              </Button>
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm'>Max revision attempts</span>
              <Button variant='ghost' size='sm' className='gap-2' onClick={() => {
                setEditField({ label: 'Max Revision Attempts', key: 'maxRevisionAttempts', suffix: 'attempts' })
                setEditOpen(true)
              }}>
                <span className='font-medium'>{config.maxRevisionAttempts}</span>
                <Pencil className='h-3 w-3' />
              </Button>
            </div>
          </div>
        </ConfigCard>

        <ConfigCard icon={Users} title='Student Validation' description='Rules for student eligibility and registration'>
          <div className='space-y-3'>
            <div className='flex items-center justify-between'>
              <span className='text-sm'>Academic year validation</span>
              <Switch checked={config.academicYearValidation} onCheckedChange={() => handleToggle('academicYearValidation')} />
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm'>Block first-year students</span>
              <Switch checked={config.firstYearBlock} onCheckedChange={() => handleToggle('firstYearBlock')} />
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm'>Block duplicate organization</span>
              <Switch checked={config.duplicateOrgBlock} onCheckedChange={() => handleToggle('duplicateOrgBlock')} />
            </div>
            <div className='flex items-center justify-between'>
              <span className='text-sm'>Max concurrent internships</span>
              <Button variant='ghost' size='sm' className='gap-2' onClick={() => {
                setEditField({ label: 'Max Concurrent Internships', key: 'maxConcurrentInternships', suffix: 'internships' })
                setEditOpen(true)
              }}>
                <span className='font-medium'>{config.maxConcurrentInternships}</span>
                <Pencil className='h-3 w-3' />
              </Button>
            </div>
          </div>
        </ConfigCard>
      </div>

      <Card className='mt-4'>
        <CardHeader>
          <CardTitle className='text-base'>Parameter Audit</CardTitle>
          <CardDescription>All rule changes are logged for compliance review</CardDescription>
        </CardHeader>
        <CardContent>
          <p className='text-sm text-muted-foreground'>
            Rule configuration changes are automatically recorded in the{' '}
            <a href='/admin/audit-logs' className='text-primary underline underline-offset-2'>
              Audit Logs
            </a>
            .
          </p>
        </CardContent>
      </Card>

      {editField && (
        <NumericEditDialog
          key={editField.key + String(config[editField.key])}
          open={editOpen}
          onOpenChange={setEditOpen}
          label={editField.label}
          value={config[editField.key] as number}
          onSave={handleNumericSave(editField.key)}
          suffix={editField.suffix}
        />
      )}
    </>
  )
}
