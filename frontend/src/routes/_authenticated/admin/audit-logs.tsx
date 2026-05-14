import { AdminAuditLogs } from '@/features/admin/audit-logs'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/admin/audit-logs')({
  component: AdminAuditLogs,
})
