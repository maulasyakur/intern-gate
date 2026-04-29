import {
  LayoutDashboard,
  Calendar,
  UserRound,
  File,
  Wrench,
  LucideMessageSquareWarning,
} from 'lucide-react'
import { type SidebarData } from '../types'
import { QuestionMarkCircledIcon } from '@radix-ui/react-icons'

export const adminSidebarData: SidebarData = {
  navGroups: [
    {
      title: 'Main',
      items: [
        {
          title: 'Dashboard',
          url: '/',
          icon: LayoutDashboard,
        },
        {
          title: 'User Management',
          icon: UserRound,
          url: '/admin/user-management',
        },
        {
          title: 'Rule Configuration',
          icon: Wrench,
          url: '/admin/rule-configuration',
        },
      ],
    },
    {
      title: 'Monitoring',
      items: [
        {
          title: 'Audit Logs',
          icon: Calendar,
          url: '/admin/audit-logs',
        },
        {
          title: 'System Reports',
          icon: File,
          url: '/admin/system-reports',
        },
      ],
    },
    {
      title: 'System',
      items: [
        {
          title: 'System Settings',
          icon: LucideMessageSquareWarning,
          url: '/admin/system-settings',
        },
        {
          title: 'Help & Support',
          icon: QuestionMarkCircledIcon,
          url: '/admin/help-support',
        },
      ],
    },
  ],
}
