import { Survey } from '@/features/student/survey'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/student/survey')({
  component: Survey,
})