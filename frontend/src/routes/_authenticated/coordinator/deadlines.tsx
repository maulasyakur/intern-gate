import { createFileRoute } from '@tanstack/react-router'
import { CoordinatorDeadlines } from '@/features/coordinator/deadlines'

export const Route = createFileRoute('/_authenticated/coordinator/deadlines')({
  component: CoordinatorDeadlines,
})
