import { Link } from '@tanstack/react-router'
import { CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function SupervisorSuccess() {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="container flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
              <svg
                className="h-4 w-4 text-primary-foreground"
                viewBox="0 0 18 18"
                fill="none"
              >
                <rect x="1" y="1" width="7" height="7" rx="1.5" fill="currentColor" />
                <rect
                  x="10"
                  y="1"
                  width="7"
                  height="7"
                  rx="1.5"
                  fill="currentColor"
                  opacity="0.6"
                />
                <rect
                  x="1"
                  y="10"
                  width="7"
                  height="7"
                  rx="1.5"
                  fill="currentColor"
                  opacity="0.6"
                />
                <rect
                  x="10"
                  y="10"
                  width="7"
                  height="7"
                  rx="1.5"
                  fill="currentColor"
                />
              </svg>
            </div>
            <span className="text-lg font-bold">InternGate</span>
            <span className="text-sm text-muted-foreground">
              Supervisor Portal
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm text-center">
          <div className="mb-4 flex justify-center">
            <CheckCircle className="h-16 w-16 text-green-600" />
          </div>
          <h1 className="mb-2 text-2xl font-bold">Decision Submitted</h1>
          <p className="mb-6 text-muted-foreground">
            Your decision has been successfully submitted. The student and
            coordinator have been notified.
          </p>
          <Button asChild className="w-full">
            <Link to="/supervisor/verify" search={{ token: undefined }}>Process Another Request</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
