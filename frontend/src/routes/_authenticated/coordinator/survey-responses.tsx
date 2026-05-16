import { CoordinatorSurveyResponses } from '@/features/coordinator/survey-responses'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/coordinator/survey-responses')({
  component: CoordinatorSurveyResponses,
})
