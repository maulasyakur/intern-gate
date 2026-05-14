import { AdminUserManagement } from '@/features/admin/user-management'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/admin/user-management')({
  component: AdminUserManagement,
})
