import { createFileRoute } from '@tanstack/react-router'
import { CoordinatorEligibleStudents } from '@/features/coordinator/eligible-students'

export const Route = createFileRoute('/_authenticated/coordinator/student-list')({
  component: CoordinatorEligibleStudents,
})
