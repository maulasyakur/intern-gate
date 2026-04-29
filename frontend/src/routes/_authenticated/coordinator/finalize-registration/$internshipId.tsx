import { createFileRoute } from '@tanstack/react-router'
import { FinalizeRegistration } from '@/features/coordinator/finalize-registration'

export const Route = createFileRoute('/_authenticated/coordinator/finalize-registration/$internshipId')({
  component: FinalizeRegistration,
})
