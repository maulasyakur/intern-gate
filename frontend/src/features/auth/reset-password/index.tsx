import { Link, useSearch } from '@tanstack/react-router'
import { ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AuthLayout } from '../auth-layout'
import { ResetPasswordForm } from './components/reset-password-form'

export function ResetPassword() {
  const { token } = useSearch({ from: '/(auth)/reset-password' })

  if (!token) {
    return (
      <AuthLayout>
        <Card className='gap-4'>
          <CardHeader>
            <div className='flex justify-center'>
              <div className='flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-950'>
                <ShieldAlert className='h-6 w-6 text-red-600' />
              </div>
            </div>
            <CardTitle className='text-center text-lg tracking-tight'>
              Invalid Reset Link
            </CardTitle>
            <CardDescription className='text-center'>
              This password reset link is invalid or has expired. Please request
              a new reset link.
            </CardDescription>
          </CardHeader>
          <CardContent className='flex justify-center'>
            <Link to='/forgot-password'>
              <Button variant='outline'>Request New Link</Button>
            </Link>
          </CardContent>
        </Card>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <Card className='gap-4'>
        <CardHeader>
          <CardTitle className='text-lg tracking-tight'>
            Reset Password
          </CardTitle>
          <CardDescription>
            Enter your new password below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResetPasswordForm token={token} />
        </CardContent>
        <CardFooter>
          <p className='mx-auto px-8 text-center text-sm text-balance text-muted-foreground'>
            Remember your password?{' '}
            <Link
              to='/sign-in'
              className='underline underline-offset-4 hover:text-primary'
            >
              Sign in
            </Link>
            .
          </p>
        </CardFooter>
      </Card>
    </AuthLayout>
  )
}
