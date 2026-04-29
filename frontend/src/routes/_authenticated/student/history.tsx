import { History } from '@/features/student/history'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/student/history')({
  component: History,
})