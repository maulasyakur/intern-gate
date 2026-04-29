import MyInternships from '@/features/student/internships/index'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/student/internships')({
  component: MyInternships,
})
