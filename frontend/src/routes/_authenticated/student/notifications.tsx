import { Notifications } from '@/features/student/notifications'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/student/notifications')({
  component: Notifications,
})