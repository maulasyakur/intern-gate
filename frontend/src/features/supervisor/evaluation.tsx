import { useState } from 'react'
import { Check, FileText, Upload, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const mockData = {
  student: {
    name: 'Alice Student',
    studentId: 'b21000001',
    department: 'Computer Engineering',
    email: 'b21000001@hu.edu.tr',
    company: 'EvilCorp Inc',
    position: 'Software Developer Intern',
    course: 'BBM325',
    id: 'BBM325-2026-001',
    reportSubmitted: '15 Jan 2026',
  },
  internship: {
    startDate: '01 Oct 2025',
    endDate: '31 Dec 2025',
    duration: '90 days (62 working days)',
    department: 'Backend Development',
    supervisor: 'John Smith',
  },
}

function StepTracker({
  steps,
}: {
  steps: { label: string; status: 'done' | 'active' | 'pending' }[]
}) {
  return (
    <div className='mb-4 flex items-center rounded-lg border bg-background p-3'>
      {steps.map((step, index) => (
        <div key={index} className='flex flex-1 items-center'>
          <div
            className={`flex items-center gap-2 ${
              step.status === 'done'
                ? 'text-green-600'
                : step.status === 'active'
                  ? 'text-red-600'
                  : 'text-muted-foreground'
            }`}
          >
            <div
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                step.status === 'done'
                  ? 'bg-green-600 text-white'
                  : step.status === 'active'
                    ? 'bg-red-600 text-white'
                    : 'bg-border text-muted-foreground'
              }`}
            >
              {step.status === 'done' ? (
                <Check className='h-3 w-3' />
              ) : (
                index + 1
              )}
            </div>
            <span className='text-xs font-medium'>{step.label}</span>
          </div>
          {index < steps.length - 1 && (
            <div
              className={`ml-2 h-px flex-1 ${
                step.status === 'done' ? 'bg-green-600' : 'bg-border'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  )
}

function RadioGroup({
  name,
  options,
  label,
}: {
  name: string
  options: string[]
  label: string
}) {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <div className='space-y-2'>
      <Label className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
        {label}
      </Label>
      <div className='flex flex-wrap gap-2'>
        {options.map((option) => (
          <label
            key={option}
            className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-all ${
              selected === option
                ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-950'
                : 'border-border hover:border-purple-300'
            }`}
          >
            <input
              type='radio'
              name={name}
              value={option}
              checked={selected === option}
              onChange={() => setSelected(option)}
              className='accent-red-500'
            />
            {option}
          </label>
        ))}
      </div>
    </div>
  )
}

export function SupervisorEvaluation() {
  const steps = [
    { label: 'Internship Result Doc', status: 'done' as const },
    { label: 'Report Evaluation', status: 'active' as const },
    { label: 'Submitted', status: 'pending' as const },
  ]

  return (
    <div className='min-h-screen bg-background'>
      <div className='bg-primary px-4 py-2'>
        <div className='container flex items-center gap-3'>
          <span className='text-xs text-primary-foreground/70'>
            Evaluation access token:
          </span>
          <span className='rounded bg-primary-foreground/20 px-2 py-0.5 font-mono text-xs text-primary-foreground'>
            IG-2026-TX947F
          </span>
          <span className='ml-auto text-xs text-primary-foreground/70'>
            Expires in 47:23
          </span>
        </div>
      </div>

      <div className='container py-8'>
        <div className='mb-4 flex items-center justify-between'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
              Post-Internship Evaluation
            </p>
            <h1 className='text-xl font-bold'>Evaluation Documents</h1>
          </div>
        </div>

        <StepTracker steps={steps} />

        <div className='mb-4 flex items-center gap-4 rounded-lg bg-primary p-4'>
          <div className='flex h-12 w-12 items-center justify-center rounded-full bg-primary-foreground/20 text-xl font-bold text-primary-foreground'>
            {mockData.student.name
              .split(' ')
              .map((n) => n[0])
              .join('')}
          </div>
          <div>
            <div className='font-semibold text-primary-foreground'>
              {mockData.student.name}
            </div>
            <div className='text-sm text-primary-foreground/70'>
              {mockData.student.department}
            </div>
          </div>
          <div className='ml-auto flex flex-wrap gap-2'>
            <span className='rounded bg-primary-foreground/10 px-2 py-1 text-xs text-primary-foreground'>
              {mockData.student.course}
            </span>
            <span className='rounded bg-primary-foreground/10 px-2 py-1 text-xs text-primary-foreground'>
              ID: {mockData.student.id}
            </span>
            <span className='rounded bg-primary-foreground/10 px-2 py-1 text-xs text-primary-foreground'>
              Report Submitted: {mockData.student.reportSubmitted}
            </span>
          </div>
        </div>

        <div className='mb-4 grid grid-cols-4 gap-3'>
          <div className='rounded-lg border bg-background p-3'>
            <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
              Company
            </div>
            <div className='text-sm font-medium'>{mockData.student.company}</div>
          </div>
          <div className='rounded-lg border bg-background p-3'>
            <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
              Department
            </div>
            <div className='text-sm font-medium'>
              {mockData.internship.department}
            </div>
          </div>
          <div className='rounded-lg border bg-background p-3'>
            <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
              Start Date
            </div>
            <div className='text-sm font-medium'>
              {mockData.internship.startDate}
            </div>
          </div>
          <div className='rounded-lg border bg-background p-3'>
            <div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
              End Date
            </div>
            <div className='text-sm font-medium'>
              {mockData.internship.endDate}
            </div>
          </div>
        </div>

        <div className='mb-8 grid grid-cols-2 gap-4'>
          <Card>
            <CardHeader className='border-b bg-purple-50 dark:bg-purple-950 pb-4'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-full bg-purple-600'>
                  <FileText className='h-4 w-4 text-white' />
                </div>
                <div>
                  <CardTitle className='text-sm'>
                    Internship Result Document
                  </CardTitle>
                  <p className='text-xs text-muted-foreground'>
                    Supervisor evaluation of student performance
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className='space-y-4 pt-4'>
              <div className='grid grid-cols-2 gap-4'>
                <div className='space-y-2'>
                  <Label>Institution Name</Label>
                  <Input
                    defaultValue={mockData.student.company}
                    readOnly
                  />
                </div>
                <div className='space-y-2'>
                  <Label>Department</Label>
                  <Input
                    defaultValue={mockData.internship.department}
                    readOnly
                  />
                </div>
              </div>

              <RadioGroup
                name='professionalism'
                label='Professionalism & Work Ethic'
                options={['Excellent', 'Good', 'Satisfactory', 'Needs Improvement']}
              />

              <RadioGroup
                name='technical'
                label='Technical Skills'
                options={['Excellent', 'Good', 'Satisfactory', 'Needs Improvement']}
              />

              <RadioGroup
                name='teamwork'
                label='Teamwork & Communication'
                options={['Excellent', 'Good', 'Satisfactory', 'Needs Improvement']}
              />

              <RadioGroup
                name='initiative'
                label='Initiative & Problem Solving'
                options={['Excellent', 'Good', 'Satisfactory', 'Needs Improvement']}
              />

              <div className='space-y-2'>
                <Label>Overall Score (out of 100)</Label>
                <div className='flex items-center gap-2'>
                  <Input type='number' className='w-20 text-center text-lg font-bold' />
                  <span className='text-muted-foreground'>/100</span>
                </div>
              </div>

              <div className='space-y-2'>
                <Label>Additional Comments</Label>
                <Textarea placeholder='Add any additional feedback...' />
              </div>

              <div className='space-y-2'>
                <Label>Signature</Label>
                <div className='flex h-16 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-border hover:border-purple-400 bg-muted/50 transition-colors'>
                  <span className='flex items-center gap-2 text-sm text-muted-foreground'>
                    <Upload className='h-4 w-4' />
                    Click to apply digital signature
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='border-b bg-blue-50 dark:bg-blue-950 pb-4'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-full bg-blue-600'>
                  <FileText className='h-4 w-4 text-white' />
                </div>
                <div>
                  <CardTitle className='text-sm'>
                    Report Evaluation Document
                  </CardTitle>
                  <p className='text-xs text-muted-foreground'>
                    Quality assessment of student report
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className='space-y-4 pt-4'>
              <div className='rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-950'>
                <p className='text-sm text-blue-700 dark:text-blue-300'>
                  <span className='font-semibold'>Declaration:</span> I confirm that
                  the student named above has completed their internship at our institution
                  for the specified duration and has submitted their internship report as
                  required by the program.
                </p>
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <div className='space-y-2'>
                  <Label>Student Name</Label>
                  <Input defaultValue={mockData.student.name} readOnly />
                </div>
                <div className='space-y-2'>
                  <Label>Student ID</Label>
                  <Input defaultValue={mockData.student.studentId} readOnly />
                </div>
                <div className='space-y-2'>
                  <Label>Course</Label>
                  <Input defaultValue={mockData.student.course} readOnly />
                </div>
                <div className='space-y-2'>
                  <Label>Application ID</Label>
                  <Input defaultValue={mockData.student.id} readOnly />
                </div>
              </div>

              <RadioGroup
                name='reportQuality'
                label='Report Quality'
                options={[
                  'Excellent',
                  'Good',
                  'Satisfactory',
                  'Poor',
                ]}
              />

              <RadioGroup
                name='technicalContent'
                label='Technical Content'
                options={[
                  'Excellent',
                  'Good',
                  'Satisfactory',
                  'Poor',
                ]}
              />

              <RadioGroup
                name='documentation'
                label='Documentation & Formatting'
                options={[
                  'Excellent',
                  'Good',
                  'Satisfactory',
                  'Poor',
                ]}
              />

              <div className='space-y-2'>
                <Label>Written Evaluation</Label>
                <Textarea
                  placeholder='Provide your detailed evaluation of the internship report...'
                  className='min-h-[100px]'
                />
              </div>

              <RadioGroup
                name='engineeringBackground'
                label='Engineering Background Required'
                options={['Yes', 'No', 'Partially']}
              />

              <div className='space-y-2'>
                <Label>Supervisor Signature</Label>
                <div className='flex h-16 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-border hover:border-blue-400 bg-muted/50 transition-colors'>
                  <span className='flex items-center gap-2 text-sm text-muted-foreground'>
                    <Upload className='h-4 w-4' />
                    Click to apply digital signature
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='flex items-center gap-4 rounded-lg border border-l-4 border-primary bg-background p-4'>
          <div className='flex-1'>
            <p className='text-sm text-muted-foreground'>
              By submitting these documents, you confirm that the information
              provided is accurate and complete.
            </p>
          </div>
          <Button className='gap-2'>
            <FileText className='h-4 w-4' />
            Submit Evaluation
          </Button>
        </div>
      </div>
    </div>
  )
}