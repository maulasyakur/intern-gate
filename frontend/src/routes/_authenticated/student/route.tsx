import { createFileRoute, redirect } from '@tanstack/react-router'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'
import { useAuthStore } from '@/stores/auth-store'

export const Route = createFileRoute('/_authenticated/student')({
  beforeLoad: async () => {
    const { auth } = useAuthStore.getState()
    const userRole = auth.user?.role[0]
    if (userRole && userRole !== 'STUDENT') {
      if (userRole === 'COORDINATOR') {
        throw redirect({ to: '/coordinator' })
      } else if (userRole === 'ADVISOR') {
        throw redirect({ to: '/advisor' })
      } else if (userRole === 'ADMIN') {
        throw redirect({ to: '/admin' })
      } else {
        throw redirect({ to: '/sign-in' })
      }
    }
  },
  component: AuthenticatedLayout,
})
