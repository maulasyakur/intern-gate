import { createFileRoute } from '@tanstack/react-router'
import { ApproveRegistration } from '@/features/coordinator/approve-registration'

export const Route = createFileRoute(
  '/_authenticated/coordinator/approve-registration/$internshipId'
)({
  component: ApproveRegistration,
})
