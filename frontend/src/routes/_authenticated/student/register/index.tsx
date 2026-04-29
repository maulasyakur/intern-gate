import RegisterInternship from '@/features/student/register'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/student/register/')({
  component: RegisterInternship,
})
