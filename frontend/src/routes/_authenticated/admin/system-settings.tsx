import { AdminSystemSettings } from '@/features/admin/system-settings'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/admin/system-settings')({
  component: AdminSystemSettings,
})
