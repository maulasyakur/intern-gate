import { createFileRoute } from '@tanstack/react-router'
import { ReviewCommitment } from '@/features/advisor/review-commitment'

export const Route = createFileRoute('/_authenticated/advisor/review-commitment/$commitmentId')({
  component: ReviewCommitment,
})
