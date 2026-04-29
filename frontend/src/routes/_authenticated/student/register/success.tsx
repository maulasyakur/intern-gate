import ApplicationSuccess from '@/features/student/register/success'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/student/register/success')({
  component: ApplicationSuccess,
  validateSearch: (search: Record<string, unknown>) => {
    return {
      registrationId: search.registrationId ? Number(search.registrationId) : undefined,
      course: (search.course as string) || 'BBM325',
      companyName: (search.companyName as string) || '',
      status: (search.status as string) || 'PENDING',
      submittedAt: (search.submittedAt as string) || new Date().toISOString(),
    }
  },
})