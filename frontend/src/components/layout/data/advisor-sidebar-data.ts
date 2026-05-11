import { LayoutDashboard, Calendar, Newspaper } from 'lucide-react'
import { type SidebarData } from '../types'

export const advisorSidebarData: SidebarData = {
  navGroups: [
    {
      title: 'Main',
      items: [
        {
          title: 'Dashboard',
          url: '/advisor',
          icon: LayoutDashboard,
        },
        {
          title: 'Pending Approvals',
          icon: Newspaper,
          url: '/advisor/pending-applications',
        },
        {
          title: 'Approval History',
          icon: Calendar,
          url: '/advisor/approval-history',
        },
      ],
    },
  ],
}
