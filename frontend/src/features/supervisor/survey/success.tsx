import { CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function SupervisorSurveySuccess() {
  return (
    <div className='min-h-screen bg-background'>
      <div className='border-b'>
        <div className='container flex h-14 items-center justify-between px-4'>
          <div className='flex items-center gap-2'>
            <div className='flex h-8 w-8 items-center justify-center rounded-md bg-primary'>
              <svg
                className='h-4 w-4 text-primary-foreground'
                viewBox='0 0 18 18'
                fill='none'
              >
                <rect x='1' y='1' width='7' height='7' rx='1.5' fill='currentColor' />
                <rect x='10' y='1' width='7' height='7' rx='1.5' fill='currentColor' opacity='0.6' />
                <rect x='1' y='10' width='7' height='7' rx='1.5' fill='currentColor' opacity='0.6' />
                <rect x='10' y='10' width='7' height='7' rx='1.5' fill='currentColor' />
              </svg>
            </div>
            <span className='text-lg font-bold'>InternGate</span>
            <span className='text-sm text-muted-foreground'>
              Supervisor Portal
            </span>
          </div>
        </div>
      </div>

      <div className='flex items-center justify-center px-4 py-12'>
        <div className='w-full max-w-md text-center'>
          <div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-950'>
            <CheckCircle className='h-8 w-8 text-green-600' />
          </div>

          <h1 className='mb-2 text-2xl font-bold'>Survey Submitted!</h1>
          <p className='mb-6 text-muted-foreground'>
            Thank you for your feedback. Your responses have been recorded.
          </p>

          <div className='rounded-lg border bg-muted/50 p-4 text-left'>
            <h3 className='mb-2 text-sm font-semibold'>What happens next?</h3>
            <ul className='space-y-1 text-sm text-muted-foreground'>
              <li>✓ The internship coordinator will review the feedback</li>
              <li>✓ Survey data is used to improve the internship program</li>
              <li>✓ You can close this window now</li>
            </ul>
          </div>

          <Button className='mt-6' onClick={() => window.close()}>
            Close Window
          </Button>
        </div>
      </div>
    </div>
  )
}
