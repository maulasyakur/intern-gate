import { createFileRoute } from '@tanstack/react-router'
import { SupervisorEvaluation } from '@/features/supervisor/evaluation'

export const Route = createFileRoute('/supervisor/evaluate/')({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      token: search.token as string | undefined,
    }
  },
  component: SupervisorEvaluation,
})