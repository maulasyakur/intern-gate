import { useEffect, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { $api } from '@/lib/api'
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
import type { components } from '@/types/api-typegen'

type Profile = components['schemas']['UserProfileResponse']

const formSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
})

export function ProfileForm({
  className,
  ...props
}: React.HTMLAttributes<HTMLFormElement>) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoadingProfile, setIsLoadingProfile] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    ;(async () => {
      const { data, error } = await $api.GET('/api/v1/users/me')
      if (error) {
        toast.error('Failed to load profile')
        return
      }
      setProfile(data)
      setIsLoadingProfile(false)
    })()
  }, [])

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    values: {
      firstName: profile?.firstName ?? '',
      lastName: profile?.lastName ?? '',
    },
  })

  async function onSubmit(data: z.infer<typeof formSchema>) {
    setIsSaving(true)

    const { data: updated, error } = await $api.PUT('/api/v1/users/me', {
      body: { firstName: data.firstName, lastName: data.lastName },
    })

    setIsSaving(false)

    if (error) {
      toast.error('Failed to update profile')
      return
    }

    setProfile(updated)
    toast.success('Profile updated')
  }

  if (isLoadingProfile) {
    return (
      <div className='flex items-center justify-center py-12'>
        <Loader2 className='h-6 w-6 animate-spin text-muted-foreground' />
      </div>
    )
  }

  const isStudent = profile?.role === 'STUDENT'

  const initials = `${profile?.firstName?.charAt(0) ?? ''}${profile?.lastName?.charAt(0) ?? ''}`

  const roleClass =
    profile?.role === 'ADMIN'
      ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
      : profile?.role === 'COORDINATOR'
        ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
        : profile?.role === 'ADVISOR'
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
              {profile?.firstName} {profile?.lastName}
            </span>
            <Badge className={roleClass}>{profile?.role}</Badge>
          </div>
          <p className='text-sm text-muted-foreground'>{profile?.email}</p>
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
                <dd>{profile?.email}</dd>
              </div>
              {isStudent && (
                <>
                  <div className='flex justify-between'>
                    <dt className='text-muted-foreground'>Student Number</dt>
                    <dd>{profile?.studentNumber ?? '-'}</dd>
                  </div>
                  <div className='flex justify-between'>
                    <dt className='text-muted-foreground'>Academic Year</dt>
                    <dd>{profile?.academicYear ?? '-'}</dd>
                  </div>
                  <div className='flex justify-between'>
                    <dt className='text-muted-foreground'>Eligibility</dt>
                    <dd>
                      <Badge
                        variant={
                          profile?.isEligible ? 'default' : 'destructive'
                        }
                      >
                        {profile?.isEligible ? 'Eligible' : 'Not Eligible'}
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

          <Button type='submit' disabled={isSaving}>
            {isSaving ? (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : null}
            Save Changes
          </Button>
        </form>
      </Form>
    </div>
  )
}
