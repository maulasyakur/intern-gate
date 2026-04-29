import { useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { Loader2, LogIn } from 'lucide-react'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { $api } from '@/lib/api'
import { cn } from '@/lib/utils'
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
import { PasswordInput } from '@/components/password-input'

const formSchema = z.object({
  email: z
    .email({
      error: (iss) =>
        iss.input === '' ? 'Please enter your email' : undefined,
    })
    .refine((email) => email.endsWith('@cs.hacettepe.edu.tr'), {
      message: 'Email must be from the cs.hacettepe.edu.tr domain',
    }),
  password: z
    .string()
    .min(1, 'Please enter your password')
    .min(7, 'Password must be at least 7 characters long'),
})

interface UserAuthFormProps extends React.HTMLAttributes<HTMLFormElement> {
  redirectTo?: string
}

export function UserAuthForm({
  className,
  redirectTo,
  ...props
}: UserAuthFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const { auth } = useAuthStore()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  async function onSubmit(data: z.infer<typeof formSchema>) {
    setIsLoading(true)

    try {
      const { data: response, error } = await $api.POST('/api/v1/auth/login', {
        body: { email: data.email, password: data.password },
      })

      if (error) {
        setIsLoading(false)
        toast.error(error.message || 'Invalid credentials')
        return
      }

      // Handle successful authentication
      const mockUser = {
        email: data.email,
        role: response?.role ? [response.role] : ['STUDENT'],
        exp: 0,
        mustChangePassword: response?.mustChangePassword ?? false,
      }

      auth.setUser(mockUser)
      auth.setAccessToken(response?.accessToken || '')
      auth.setRefreshToken(response?.refreshToken || '')
      const userRole = response?.role || 'STUDENT'
      const targetPath = redirectTo
        ? redirectTo
        : userRole === 'STUDENT'
          ? '/student'
          : userRole === 'COORDINATOR'
            ? '/coordinator'
            : userRole === 'ADMIN'
              ? '/admin'
              : userRole === 'ADVISOR'
                ? '/advisor'
                : '/'

      if (response?.mustChangePassword) {
        toast.success(`Welcome back! Please change your password.`)
        navigate({ to: '/change-password', replace: true })
      } else {
        toast.success(`Welcome back, ${data.email}!`)
        navigate({ to: targetPath, replace: true })
      }
    } catch {
      toast.error('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn('grid gap-3', className)}
        {...props}
      >
        <FormField
          control={form.control}
          name='email'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  placeholder='example@cs.hacettepe.edu.tr'
                  {...field}
                  type='email'
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem className='relative'>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <PasswordInput placeholder='********' {...field} />
              </FormControl>
              <FormMessage />
              <Link
                to='/forgot-password'
                className='absolute end-0 -top-0.5 text-sm font-medium text-muted-foreground hover:opacity-75'
              >
                Forgot password?
              </Link>
            </FormItem>
          )}
        />
        <Button className='mt-2' disabled={isLoading}>
          {isLoading ? <Loader2 className='animate-spin' /> : <LogIn />}
          Sign in
        </Button>
      </form>
    </Form>
  )
}
