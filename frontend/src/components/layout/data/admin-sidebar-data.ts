import {
  LayoutDashboard,
  Calendar,
  UserRound,
  File,
  Wrench,
  Settings,
  UserCog,
  Palette,
  Bell,
  HelpCircle,
  ClipboardList,
} from 'lucide-react'
import { type SidebarData } from '../types'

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
        {
          title: 'Survey Responses',
          icon: ClipboardList,
          url: '/admin/survey-responses',
        },
      ],
    },
    {
      title: 'System',
      items: [
        {
          title: 'System Settings',
          icon: Wrench,
          url: '/admin/system-settings',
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
            {
              title: 'Notifications',
              url: '/settings/notifications',
              icon: Bell,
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
