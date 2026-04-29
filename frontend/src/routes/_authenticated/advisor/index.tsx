import { createFileRoute } from '@tanstack/react-router'
import { AdvisorDashboard } from '@/features/advisor'

export const Route = createFileRoute('/_authenticated/advisor/')({
  component: AdvisorDashboard,
})
