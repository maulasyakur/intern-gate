import { StudentDashboard } from '@/features/student/dashboard'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/student/')({
  component: StudentDashboard,
})
