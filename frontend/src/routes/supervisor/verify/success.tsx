import { createFileRoute } from '@tanstack/react-router'
import { SupervisorSuccess } from '@/features/supervisor/verify/success'

export const Route = createFileRoute('/supervisor/verify/success')({
  component: SupervisorSuccess,
})
