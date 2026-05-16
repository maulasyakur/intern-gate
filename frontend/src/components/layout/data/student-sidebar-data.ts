import {
  LayoutDashboard,
  HelpCircle,
  Bell,
  Palette,
  Settings,
  UserCog,
  Briefcase,
  Calendar,
  Clock,
  File,
  Newspaper,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const studentSidebarData: SidebarData = {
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
          title: 'My Internships',
          icon: Briefcase,
          items: [
            {
              title: 'Active Internships',
              url: '/student/internships',
            },
            {
              title: 'History',
              url: '/student/history',
            },
          ],
        },
      ],
    },
    {
      title: 'Actions',
      items: [
        {
          title: 'Register Internship',
          icon: Calendar,
          url: '/student/register',
        },
        {
          title: 'Submit Report',
          icon: File,
          url: '/student/report',
        },
        {
          title: 'Feedback Survey',
          icon: Newspaper,
          url: '/student/survey',
        },
      ],
    },
    {
      title: 'Track',
      items: [
        {
          title: 'Deadlines',
          icon: Clock,
          url: '/student/deadlines',
        },
        {
          title: 'Notifications',
          icon: Bell,
          url: '/student/notifications',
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
