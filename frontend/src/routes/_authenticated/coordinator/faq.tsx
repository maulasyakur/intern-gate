import { FaqPanel } from '@/features/faq/faq-panel'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/coordinator/faq')({
  component: FaqPanel,
})