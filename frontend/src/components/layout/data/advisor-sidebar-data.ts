import {
  LayoutDashboard,
  Calendar,
  Newspaper,
  Settings,
  UserCog,
  Palette,
  HelpCircle,
} from 'lucide-react'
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
    {
      title: 'Support',
      items: [
        {
          title: 'Settings',
          icon: Settings,
          items: [
            {
              title: 'Profile',
              url: '/settings',
              icon: UserCog,
            },
            {
              title: 'Appearance',
              url: '/settings/appearance',
              icon: Palette,
            },
          ],
        },
        {
          title: 'Help Center',
          url: '/student/faq',
          icon: HelpCircle,
        },
      ],
    },
  ],
}
