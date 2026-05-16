import { AdminSurveyResponses } from '@/features/admin/survey-responses'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/admin/survey-responses')({
  component: AdminSurveyResponses,
})
