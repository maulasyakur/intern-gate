import { useState, useMemo } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useAuthStore } from '@/stores/auth-store'

type MockProfile = {
  firstName: string
  lastName: string
  email: string
  role: string
  department: string
  studentNumber?: string
  academicYear?: number
  isEligible?: boolean
}

const mockProfiles: Record<string, MockProfile> = {
  'g-freeman@cs.hacettepe.edu.tr': {
    firstName: 'Gordon',
    lastName: 'Freeman',
    email: 'g-freeman@cs.hacettepe.edu.tr',
    role: 'STUDENT',
    department: 'Computer Engineering',
    studentNumber: 'B21000001',
    academicYear: 3,
    isEligible: true,
  },
  '2ndyear@cs.hacettepe.edu.tr': {
    firstName: 'Alyx',
    lastName: 'Vance',
    email: '2ndyear@cs.hacettepe.edu.tr',
    role: 'STUDENT',
    department: 'Computer Engineering',
    studentNumber: 'B21000002',
    academicYear: 2,
    isEligible: true,
  },
  '3rdyear@cs.hacettepe.edu.tr': {
    firstName: 'Eli',
    lastName: 'Maxwell',
    email: '3rdyear@cs.hacettepe.edu.tr',
    role: 'STUDENT',
    department: 'Computer Engineering',
    studentNumber: 'B21000003',
    academicYear: 3,
    isEligible: false,
  },
  'firstyear@cs.hacettepe.edu.tr': {
    firstName: 'Barney',
    lastName: 'Calhoun',
    email: 'firstyear@cs.hacettepe.edu.tr',
    role: 'STUDENT',
    department: 'Computer Engineering',
    studentNumber: 'B21000004',
    academicYear: 1,
    isEligible: true,
  },
  'coordinator@cs.hacettepe.edu.tr': {
    firstName: 'John',
    lastName: 'Coordinator',
    email: 'coordinator@cs.hacettepe.edu.tr',
    role: 'COORDINATOR',
    department: 'Computer Engineering',
  },
  'advisor@cs.hacettepe.edu.tr': {
    firstName: 'Sarah',
    lastName: 'Advisor',
    email: 'advisor@cs.hacettepe.edu.tr',
    role: 'ADVISOR',
    department: 'Computer Engineering',
  },
  'admin@cs.hacettepe.edu.tr': {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@cs.hacettepe.edu.tr',
    role: 'ADMIN',
    department: 'System Administration',
  },
}

function getProfile(email?: string): MockProfile {
  if (email && mockProfiles[email]) return mockProfiles[email]
  const fallbackName = email?.split('@')[0] ?? 'User'
  return {
    firstName: fallbackName.charAt(0).toUpperCase() + fallbackName.slice(1),
    lastName: '',
    email: email ?? 'unknown@cs.hacettepe.edu.tr',
    role: 'STUDENT',
    department: 'Computer Engineering',
  }
}

const formSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
})

export function ProfileForm({
  className,
  ...props
}: React.HTMLAttributes<HTMLFormElement>) {
  const [isLoading, setIsLoading] = useState(false)
  const { auth } = useAuthStore()
  const profile = useMemo(() => getProfile(auth.user?.email), [auth.user?.email])
  const isStudent = profile.role === 'STUDENT'

  const initials = `${profile.firstName.charAt(0)}${profile.lastName.charAt(0) || ''}`

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: profile.firstName,
      lastName: profile.lastName,
    },
  })

  async function onSubmit(_data: z.infer<typeof formSchema>) {
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsLoading(false)
    toast.success('Profile updated (mock)')
  }

  const roleClass =
    profile.role === 'ADMIN'
      ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
      : profile.role === 'COORDINATOR'
        ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
        : profile.role === 'ADVISOR'
          ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300'
          : 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300'

  return (
    <div className='space-y-6'>
      <div className='flex items-center gap-4'>
        <div className='flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary'>
          {initials || '?'}
        </div>
        <div>
          <div className='flex items-center gap-2'>
            <span className='text-lg font-medium'>
              {profile.firstName} {profile.lastName}
            </span>
            <Badge className={roleClass}>{profile.role}</Badge>
          </div>
          <p className='text-sm text-muted-foreground'>{profile.email}</p>
        </div>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className={cn('space-y-4', className)}
          {...props}
        >
          <div className='grid gap-4 sm:grid-cols-2'>
            <FormField
              control={form.control}
              name='firstName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='lastName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className='border-t pt-4'>
            <h4 className='mb-3 text-sm font-medium'>Account Information</h4>
            <dl className='space-y-2 text-sm'>
              <div className='flex justify-between'>
                <dt className='text-muted-foreground'>Email</dt>
                <dd>{profile.email}</dd>
              </div>
              <div className='flex justify-between'>
                <dt className='text-muted-foreground'>Department</dt>
                <dd>{profile.department}</dd>
              </div>
              {isStudent && (
                <>
                  <div className='flex justify-between'>
                    <dt className='text-muted-foreground'>Student Number</dt>
                    <dd>{profile.studentNumber}</dd>
                  </div>
                  <div className='flex justify-between'>
                    <dt className='text-muted-foreground'>Academic Year</dt>
                    <dd>{profile.academicYear}</dd>
                  </div>
                  <div className='flex justify-between'>
                    <dt className='text-muted-foreground'>Eligibility</dt>
                    <dd>
                      <Badge
                        variant={profile.isEligible ? 'default' : 'destructive'}
                      >
                        {profile.isEligible ? 'Eligible' : 'Not Eligible'}
                      </Badge>
                    </dd>
                  </div>
                </>
              )}
            </dl>
          </div>

          <p className='text-xs text-muted-foreground'>
            Role, email, and departmental information cannot be edited here.
          </p>

          <Button type='submit' disabled={isLoading}>
            {isLoading ? <Loader2 className='mr-2 h-4 w-4 animate-spin' /> : null}
            Save Changes
          </Button>
        </form>
      </Form>
    </div>
  )
}
