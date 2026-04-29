import { createFileRoute } from '@tanstack/react-router'
import { CoordinatorDashboard } from '@/features/coordinator'

export const Route = createFileRoute('/_authenticated/coordinator/')({
  component: CoordinatorDashboard,
})
