import { Deadlines } from '@/features/student/deadlines'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/student/deadlines')({
  component: Deadlines,
})