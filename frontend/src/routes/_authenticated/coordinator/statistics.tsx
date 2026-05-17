import { CoordinatorStatistics } from '@/features/coordinator/statistics'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/coordinator/statistics')({
  component: CoordinatorStatistics,
})
