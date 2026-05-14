import { AdminSystemReports } from '@/features/admin/system-reports'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/admin/system-reports')({
  component: AdminSystemReports,
})
