import { createFileRoute } from '@tanstack/react-router'
import { SupervisorVerify } from '@/features/supervisor/verify'

export const Route = createFileRoute('/supervisor/verify/')({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      token: search.token as string | undefined,
    }
  },
  component: SupervisorVerify,
})