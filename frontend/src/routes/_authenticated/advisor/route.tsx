import { createFileRoute, redirect } from '@tanstack/react-router'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'
import { useAuthStore } from '@/stores/auth-store'

export const Route = createFileRoute('/_authenticated/advisor')({
  beforeLoad: async () => {
    const { auth } = useAuthStore.getState()
    const userRole = auth.user?.role[0]
    if (userRole !== 'ADVISOR') {
      if (userRole === 'STUDENT') {
        throw redirect({ to: '/student' })
      } else if (userRole === 'COORDINATOR') {
        throw redirect({ to: '/coordinator' })
      } else if (userRole === 'ADMIN') {
        throw redirect({ to: '/admin' })
      } else {
        throw redirect({ to: '/sign-in' })
      }
    }
  },
  component: AuthenticatedLayout,
})
