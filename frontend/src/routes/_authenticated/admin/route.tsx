import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'
import { useAuthStore } from '@/stores/auth-store'
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/admin')({
  beforeLoad: () => {
    const { auth } = useAuthStore.getState()
    const userRole = auth.user?.role[0]
    if (userRole !== 'ADMIN') {
      if (userRole === 'COORDINATOR') {
        throw redirect({ to: '/coordinator' })
      } else if (userRole === 'ADVISOR') {
        throw redirect({ to: '/advisor' })
      } else if (userRole === 'STUDENT') {
        throw redirect({ to: '/student' })
      } else {
        throw redirect({ to: '/sign-in' })
      }
    }
  },
  component: AuthenticatedLayout,
})
