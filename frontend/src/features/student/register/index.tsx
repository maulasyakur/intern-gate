import { useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Briefcase, Send } from 'lucide-react'
import { toast } from 'sonner'
import { $api } from '@/lib/api'
import { format } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import DatePicker from '@/components/ui/date-picker'
import FileUpload from '@/components/file-upload'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

const formSchema = z.object({
  course: z.enum(['BBM325', 'BBM425'], 'Please select a course'),
  companyName: z.string().min(1, 'Please enter the company name'),
  companyAddress: z.string().min(1, 'Please enter the company address'),
  departmentRole: z.string().min(1, 'Please enter the department/role'),
  supervisorEmail: z.string().email('Please enter a valid email'),
  startDate: z.date('Please select a start date'),
  endDate: z.date('Please select an end date'),
  isMultidisciplinary: z.boolean().optional(),
  commitmentDocument: z.instanceof(File).optional(),
  petitionDocument: z.instanceof(File).optional(),
  declarationDocument: z.instanceof(File).optional(),
})

type FormValues = z.infer<typeof formSchema>

export default function RegisterInternship() {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<'BBM325' | 'BBM425'>('BBM325')
  const [isMultidisciplinary, setIsMultidisciplinary] = useState<boolean>(true)
  const [commitmentDoc, setCommitmentDoc] = useState<File | null>(null)
  const [petitionDoc, setPetitionDoc] = useState<File | null>(null)
  const [declarationDoc, setDeclarationDoc] = useState<File | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      course: 'BBM325',
      companyName: '',
      companyAddress: '',
      departmentRole: '',
      supervisorEmail: '',
      startDate: new Date(),
      endDate: new Date(),
      isMultidisciplinary: true,
    },
  })

  async function onSubmit(data: FormValues) {
    setIsLoading(true)

    try {
      if (selectedCourse === 'BBM425') {
        if (isMultidisciplinary && !commitmentDoc) {
          toast.error('Please upload the Multidisciplinary Commitment Document')
          setIsLoading(false)
          return
        }
        if (!isMultidisciplinary && !petitionDoc) {
          toast.error('Please upload the Justified Petition Document')
          setIsLoading(false)
          return
        }
      }

      const payload = {
        companyName: data.companyName,
        companyAddress: data.companyAddress,
        departmentRole: data.departmentRole,
        supervisorEmail: data.supervisorEmail,
        startDate: format(data.startDate, 'yyyy-MM-dd'),
        endDate: format(data.endDate, 'yyyy-MM-dd'),
        isMultidisciplinary:
          selectedCourse === 'BBM325' ? false : isMultidisciplinary,
      }

      const { data: response, error } = await $api.POST(
        '/api/v1/registrations',
        {
          body: payload,
        }
      )

      if (error) {
        toast.error((error as { message?: string }).message || 'Failed to submit application')
        return
      }

      const registrationId = response?.id

      if (!registrationId) {
        toast.error('Registration submitted but no ID returned')
        setIsLoading(false)
        return
      }

      if (selectedCourse === 'BBM425' && isMultidisciplinary && commitmentDoc) {
        const formData = new FormData()
        formData.append('commitmentDocument', commitmentDoc)

        const { error: uploadError } = await $api.POST(
          '/api/v1/registrations/{id}/commitment-document',
          {
            params: { path: { id: Number(registrationId) } },
            body: formData as unknown as { commitmentDocument: string },
          }
        )

        if (uploadError) {
          toast.error(
            `Commitment document upload failed: ${
              (uploadError as { message?: string }).message || 'Unknown error'
            }`
          )
          setIsLoading(false)
          return
        }
      }

      // TODO: Add petition/declaration uploads when backend endpoints are available
      // - Petition document: POST /api/v1/registrations/{id}/petition-document
      // - Declaration document: POST /api/v1/registrations/{id}/declaration-document

      toast.success('Application submitted successfully!')
      navigate({
        to: '/student/register/success',
        search: {
          registrationId: Number(registrationId),
          course: selectedCourse,
          companyName: response?.companyName || 'N/A',
          status: response?.status || 'PENDING',
          submittedAt: new Date().toISOString(),
        },
      })
    } catch {
      toast.error('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Student Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>
            Apply for Internship
          </h1>
        </div>
        <Button variant='ghost' asChild>
          <button onClick={() => navigate({ to: '/student' })}>
            <ArrowLeft className='mr-2 h-4 w-4' />
            Back to Dashboard
          </button>
        </Button>
      </div>

      <div className='grid gap-4 lg:grid-cols-3'>
        <div className='space-y-4 lg:col-span-2'>
          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                  <Briefcase className='h-4 w-4 text-purple-600' />
                </div>
                <div>
                  <CardTitle className='text-base'>
                    Internship Application
                  </CardTitle>
                  <CardDescription>
                    Fill in your internship details
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className='space-y-4'
                >
                  <div className='flex gap-2'>
                    <button
                      type='button'
                      onClick={() => {
                        setSelectedCourse('BBM325')
                        setIsMultidisciplinary(true)
                        setCommitmentDoc(null)
                        setPetitionDoc(null)
                        setDeclarationDoc(null)
                      }}
                      className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                        selectedCourse === 'BBM325'
                          ? 'bg-purple-600 text-white'
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      }`}
                    >
                      BBM325
                    </button>
                    <button
                      type='button'
                      onClick={() => {
                        setSelectedCourse('BBM425')
                        setIsMultidisciplinary(true)
                        setCommitmentDoc(null)
                        setPetitionDoc(null)
                        setDeclarationDoc(null)
                      }}
                      className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                        selectedCourse === 'BBM425'
                          ? 'bg-purple-600 text-white'
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      }`}
                    >
                      BBM425
                    </button>
                  </div>

                  <input
                    type='hidden'
                    {...form.register('course')}
                    value={selectedCourse}
                  />

                  <div className='mb-4 text-sm text-muted-foreground'>
                    {selectedCourse === 'BBM325'
                      ? 'Second Year Internship — For 2nd year students. Minimum 20 working days required.'
                      : 'Third Year Internship — For 3rd year students. Requires multidisciplinary commitment or petition.'}
                  </div>

                  <div className='grid gap-4 sm:grid-cols-2'>
                    <FormField
                      control={form.control}
                      name='companyName'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder='Enter company name'
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name='departmentRole'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Department / Role</FormLabel>
                          <FormControl>
                            <Input
                              placeholder='e.g. Software Engineering'
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name='supervisorEmail'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Supervisor Company Email</FormLabel>
                        <FormControl>
                          <Input
                            type='email'
                            placeholder='supervisor@company.com'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='companyAddress'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company Address</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder='Enter company address'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className='grid gap-4 sm:grid-cols-2'>
                    <FormField
                      control={form.control}
                      name='startDate'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Date</FormLabel>
                          <DatePicker
                            date={field.value}
                            onDateChange={field.onChange}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name='endDate'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>End Date</FormLabel>
                          <DatePicker
                            date={field.value}
                            onDateChange={field.onChange}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {selectedCourse === 'BBM425' && (
                    <>
                      <div className='rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950/30'>
                        <div className='flex items-center gap-3'>
                          <div className='flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-800'>
                            <span className='text-xs font-bold text-amber-600 dark:text-amber-400'>!</span>
                          </div>
                          <div className='text-sm text-amber-800 dark:text-amber-200'>
                            Third year (BBM425) students must either submit a Multidisciplinary Commitment Document signed by their advisor, or a justified petition explaining why they cannot do multidisciplinary work.
                          </div>
                        </div>
                      </div>

                      <FormField
                        control={form.control}
                        name='isMultidisciplinary'
                        render={() => (
                          <FormItem>
                            <FormLabel>Can you carry out multidisciplinary work during this internship?</FormLabel>
                            <FormControl>
                              <RadioGroup
                                value={isMultidisciplinary ? 'true' : 'false'}
                                onValueChange={(val) => setIsMultidisciplinary(val === 'true')}
                                className='flex flex-col gap-2'
                              >
                                <div className='flex items-center gap-3 rounded-lg border border-input p-3'>
                                  <RadioGroupItem value='true' id='r1' />
                                  <Label htmlFor='r1' className='flex-1 cursor-pointer'>
                                    Yes — I will submit the Multidisciplinary Commitment Document
                                  </Label>
                                </div>
                                <div className='flex items-center gap-3 rounded-lg border border-input p-3'>
                                  <RadioGroupItem value='false' id='r2' />
                                  <Label htmlFor='r2' className='flex-1 cursor-pointer'>
                                    No — I will submit a justified petition instead
                                  </Label>
                                </div>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {isMultidisciplinary ? (
                        <div className='rounded-lg bg-green-50 p-3 dark:bg-green-950/30'>
                          <div className='text-sm text-green-700 dark:text-green-300'>
                            You selected <strong>Yes</strong>. Please upload the Multidisciplinary Commitment Document signed by your academic advisor below.
                          </div>
                        </div>
                      ) : (
                        <div className='rounded-lg bg-yellow-50 p-3 dark:bg-yellow-950/30'>
                          <div className='text-sm text-yellow-700 dark:text-yellow-300'>
                            You selected <strong>No</strong>. Please upload a justified petition document explaining why your internship cannot be multidisciplinary.
                          </div>
                        </div>
                      )}

                      <div>
                        <Label className='mb-2 block'>
                          {isMultidisciplinary ? 'Multidisciplinary Commitment Document' : 'Justified Petition Document'} <span className='text-red-500'>*</span>
                        </Label>
                        {isMultidisciplinary ? (
                          <FileUpload
                            placeholder='Upload Multidisciplinary Commitment Document (PDF)'
                            accept='application/pdf'
                            onChange={(file) => setCommitmentDoc(file)}
                            value={commitmentDoc}
                          />
                        ) : (
                          <FileUpload
                            placeholder='Upload Justified Petition Document (PDF)'
                            accept='application/pdf'
                            onChange={(file) => setPetitionDoc(file)}
                            value={petitionDoc}
                          />
                        )}
                      </div>
                    </>
                  )}

                  <div>
                    <Label className='mb-2 block' htmlFor='declaration-file'>
                      Declaration &amp; Commitment Document
                      <span className='ml-2 text-xs font-normal text-muted-foreground'>(Optional)</span>
                    </Label>
                    <FileUpload
                      placeholder='Upload Declaration and Commitment Document (PDF)'
                      accept='application/pdf'
                      id='declaration-file'
                      onChange={(file) => setDeclarationDoc(file)}
                      value={declarationDoc}
                    />
                  </div>

                  <Button type='submit' disabled={isLoading} className='w-full'>
                    {isLoading ? (
                      <>Submitting...</>
                    ) : (
                      <>
                        <Send className='mr-2 h-4 w-4' />
                        Submit Application
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        <div className='space-y-4'>
          <Card>
            <CardHeader className='pb-2'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950'>
                  <Briefcase className='h-4 w-4 text-amber-600' />
                </div>
                <div>
                  <CardTitle className='text-base'>
                    Application Guidelines
                  </CardTitle>
                  <CardDescription>Please read before applying</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className='space-y-3'>
              {selectedCourse === 'BBM325' ? (
                <div className='rounded-lg bg-muted p-3'>
                  <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                    Required Documents
                  </div>
                  <ul className='mt-1 list-inside list-disc text-sm'>
                    <li>Company acceptance letter</li>
                    <li>Supervisor confirmation</li>
                    <li>Declaration & Commitment (PDF, optional)</li>
                  </ul>
                </div>
              ) : (
                <div className='rounded-lg bg-muted p-3'>
                  <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                    Required Documents
                  </div>
                  <ul className='mt-1 list-inside list-disc text-sm'>
                    <li>Company acceptance letter</li>
                    <li>Supervisor confirmation</li>
                    <li>
                      Multidisciplinary Commitment Document{' '}
                      <span className='text-amber-600 dark:text-amber-400'>(required)</span> OR
                    </li>
                    <li>Justified Petition Document (if no multidisciplinary)</li>
                  </ul>
                </div>
              )}

              <div className='rounded-lg bg-muted p-3'>
                <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                  Timeline
                </div>
                <div className='mt-1 text-sm'>
                  Apply at least 2 weeks before start date (for {selectedCourse === 'BBM325' ? '2nd' : '3rd'} year)
                </div>
              </div>

              <div className='rounded-lg bg-muted p-3'>
                <div className='text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
                  Minimum Working Days
                </div>
                <div className='mt-1 text-sm font-medium'>
                  {selectedCourse === 'BBM325' ? '20 days' : '20 days'}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
