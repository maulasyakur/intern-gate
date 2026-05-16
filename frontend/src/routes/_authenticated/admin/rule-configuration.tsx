import { AdminRuleConfiguration } from '@/features/admin/rule-configuration'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/admin/rule-configuration')({
  component: AdminRuleConfiguration,
})
