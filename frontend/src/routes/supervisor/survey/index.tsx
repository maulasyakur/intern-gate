import { createFileRoute } from '@tanstack/react-router'
import { SupervisorSurvey } from '@/features/supervisor/survey'

export const Route = createFileRoute('/supervisor/survey/')({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      token: search.token as string | undefined,
    }
  },
  component: SupervisorSurvey,
})
