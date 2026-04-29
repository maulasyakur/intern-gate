import { createFileRoute } from '@tanstack/react-router'
import { SupervisorEvaluationSuccess } from '@/features/supervisor/evaluation/success'

export const Route = createFileRoute('/supervisor/evaluate/success')({
  component: SupervisorEvaluationSuccess,
})
