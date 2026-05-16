import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/auth-store'

export const Route = createFileRoute('/_authenticated/')({
  beforeLoad: () => {
    const { auth } = useAuthStore.getState()
    const userRole = auth.user?.role[0]
    if (
      auth.user?.mustChangePassword &&
      userRole !== 'STUDENT'
    ) {
      throw redirect({ to: '/change-password' })
    }
    if (userRole === 'STUDENT') {
      throw redirect({ to: '/student' })
    } else if (userRole === 'COORDINATOR') {
      throw redirect({ to: '/coordinator' })
    } else if (userRole === 'ADVISOR') {
      throw redirect({ to: '/advisor' })
    } else if (userRole === 'ADMIN') {
      throw redirect({ to: '/admin' })
    } else {
      throw notFound()
    }
  },
})
