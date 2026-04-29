import { createFileRoute } from '@tanstack/react-router'
import { SupervisorEvaluation } from '@/features/supervisor/evaluation'

export const Route = createFileRoute('/supervisor/evaluate/')({
  component: SupervisorEvaluation,
})