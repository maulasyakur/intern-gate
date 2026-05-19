import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Settings, Save, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { $api } from '@/lib/api'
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
import { Switch } from '@/components/ui/switch'

type RuleConfig = {
  id: number
  minInternshipDurationDays: number
  requireSemesterGap: boolean
  reportDeadlineDays: number
  evaluationDeadlineDays: number
  lastUpdatedAt: string
}

export function RuleConfiguration() {
  const queryClient = useQueryClient()
  const [hasChanges, setHasChanges] = useState(false)
  const [formData, setFormData] = useState<Partial<RuleConfig>>({})

  // Fetch current config
  const { data: config, isLoading } = useQuery({
    queryKey: ['admin', 'config'],
    queryFn: async () => {
      const { data, error } = await $api.GET('/api/v1/admin/config')
      if (error) throw error
      if (data) {
        setFormData({
          minInternshipDurationDays: data.minInternshipDurationDays,
          requireSemesterGap: data.requireSemesterGap,
          reportDeadlineDays: data.reportDeadlineDays,
          evaluationDeadlineDays: data.evaluationDeadlineDays,
        })
      }
      return data
    },
  })

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (data: Partial<RuleConfig>) => {
      const { data: response, error } = await $api.PUT('/api/v1/admin/config', {
        body: {
          minInternshipDurationDays: data.minInternshipDurationDays!,
          requireSemesterGap: data.requireSemesterGap!,
          reportDeadlineDays: data.reportDeadlineDays!,
          evaluationDeadlineDays: data.evaluationDeadlineDays!,
        },
      })
      if (error) throw error
      return response
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['admin', 'config'], data)
      toast.success('Rule configuration updated successfully')
      setHasChanges(false)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update configuration')
    },
  })

  const handleChange = (field: keyof RuleConfig, value: number | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setHasChanges(true)
  }

  const handleReset = () => {
    if (config) {
      setFormData({
        minInternshipDurationDays: config.minInternshipDurationDays,
        requireSemesterGap: config.requireSemesterGap,
        reportDeadlineDays: config.reportDeadlineDays,
        evaluationDeadlineDays: config.evaluationDeadlineDays,
      })
      setHasChanges(false)
    }
  }

  const handleSave = () => {
    // Validation
    if (!formData.minInternshipDurationDays || formData.minInternshipDurationDays < 1) {
      toast.error('Minimum internship duration must be at least 1 day')
      return
    }
    if (!formData.reportDeadlineDays || formData.reportDeadlineDays < 1) {
      toast.error('Report deadline must be at least 1 day')
      return
    }
    if (!formData.evaluationDeadlineDays || formData.evaluationDeadlineDays < 1) {
      toast.error('Evaluation deadline must be at least 1 day')
      return
    }

    updateMutation.mutate(formData)
  }

  if (isLoading) {
    return <div className='p-8 text-center'>Loading configuration...</div>
  }

  return (
    <>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <p className='text-sm text-muted-foreground'>Admin Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>Rule Configuration</h1>
        </div>
        <div className='flex gap-2'>
          {hasChanges && (
            <Button variant='outline' onClick={handleReset}>
              <RotateCcw className='mr-2 h-4 w-4' />
              Reset
            </Button>
          )}
          <Button onClick={handleSave} disabled={!hasChanges || updateMutation.isPending}>
            <Save className='mr-2 h-4 w-4' />
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <div className='grid gap-6'>
        <Card>
          <CardHeader>
            <div className='flex items-center gap-2'>
              <Settings className='h-5 w-5 text-muted-foreground' />
              <div>
                <CardTitle>Internship Rules</CardTitle>
                <CardDescription>
                  Configure validation rules for internship applications
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className='grid gap-6'>
            <div className='grid gap-3'>
              <Label htmlFor='minDuration'>Minimum Internship Duration (days)</Label>
              <Input
                id='minDuration'
                type='number'
                min='1'
                max='365'
                value={formData.minInternshipDurationDays || ''}
                onChange={(e) =>
                  handleChange('minInternshipDurationDays', parseInt(e.target.value))
                }
              />
              <p className='text-sm text-muted-foreground'>
                The minimum number of working days required for a valid internship. Default: 20
                days.
              </p>
            </div>

            <div className='flex items-center justify-between rounded-lg border p-4'>
              <div className='space-y-0.5'>
                <Label htmlFor='semesterGap'>Require Semester Gap</Label>
                <p className='text-sm text-muted-foreground'>
                  Enforce that BBM325 and BBM425 internships must be completed in different
                  semesters
                </p>
              </div>
              <Switch
                id='semesterGap'
                checked={formData.requireSemesterGap || false}
                onCheckedChange={(checked) => handleChange('requireSemesterGap', checked)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Submission Deadlines</CardTitle>
            <CardDescription>
              Configure deadline policies for report and evaluation submissions
            </CardDescription>
          </CardHeader>
          <CardContent className='grid gap-6'>
            <div className='grid gap-3'>
              <Label htmlFor='reportDeadline'>Report Submission Deadline (days)</Label>
              <Input
                id='reportDeadline'
                type='number'
                min='1'
                max='180'
                value={formData.reportDeadlineDays || ''}
                onChange={(e) =>
                  handleChange('reportDeadlineDays', parseInt(e.target.value))
                }
              />
              <p className='text-sm text-muted-foreground'>
                Number of days students have to submit their internship report after the
                internship end date. Default: 30 days.
              </p>
            </div>

            <div className='grid gap-3'>
              <Label htmlFor='evaluationDeadline'>Evaluation Submission Deadline (days)</Label>
              <Input
                id='evaluationDeadline'
                type='number'
                min='1'
                max='90'
                value={formData.evaluationDeadlineDays || ''}
                onChange={(e) =>
                  handleChange('evaluationDeadlineDays', parseInt(e.target.value))
                }
              />
              <p className='text-sm text-muted-foreground'>
                Number of days supervisors have to submit evaluation documents after the student
                submits their report. Default: 7 days.
              </p>
            </div>
          </CardContent>
        </Card>

        {config && (
          <Card>
            <CardHeader>
              <CardTitle>Current Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <div className='text-sm text-muted-foreground'>
                Last updated:{' '}
                {new Date(config.lastUpdatedAt).toLocaleString('en-US', {
                  dateStyle: 'long',
                  timeStyle: 'short',
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  )
}
