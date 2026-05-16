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
  Monitor,
  HelpCircle,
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
              title: 'Account',
              url: '/settings/account',
              icon: Wrench,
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
            {
              title: 'Display',
              url: '/settings/display',
              icon: Monitor,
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
