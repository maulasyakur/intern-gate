import { Report } from '@/features/student/report'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/student/report')({
  component: Report,
})