import { createFileRoute } from '@tanstack/react-router'
import { SupervisorSurveySuccess } from '@/features/supervisor/survey/success'

export const Route = createFileRoute('/supervisor/survey/success')({
  component: SupervisorSurveySuccess,
})
