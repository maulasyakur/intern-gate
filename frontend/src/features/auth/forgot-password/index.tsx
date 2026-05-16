import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { MailCheck } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AuthLayout } from '../auth-layout'
import { ForgotPasswordForm } from './components/forgot-password-form'

export function ForgotPassword() {
  const [submitted, setSubmitted] = useState(false)

  if (submitted) {
    return (
      <AuthLayout>
        <Card className='gap-4'>
          <CardHeader>
            <div className='flex justify-center'>
              <div className='flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-950'>
                <MailCheck className='h-6 w-6 text-green-600' />
              </div>
            </div>
            <CardTitle className='text-center text-lg tracking-tight'>
              Check Your Email
            </CardTitle>
            <CardDescription className='text-center'>
              If an account exists with that email, we've sent a password reset
              link. Please check your inbox.
            </CardDescription>
          </CardHeader>
          <CardContent className='flex justify-center'>
            <Link to='/sign-in'>
              <Button variant='outline'>Back to Sign In</Button>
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
            Forgot Password
          </CardTitle>
          <CardDescription>
            Enter your registered email and <br /> we will send you a link to
            reset your password.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ForgotPasswordForm onSuccess={() => setSubmitted(true)} />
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
