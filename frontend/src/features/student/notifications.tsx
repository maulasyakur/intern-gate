import { Bell, Check, CheckCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

const mockNotifications = [
  {
    id: 1,
    text: 'Your internship report is due in 15 days',
    time: '2 hours ago',
    unread: true,
    type: 'urgent',
  },
  {
    id: 2,
    text: 'Supervisor has confirmed your internship',
    time: '2 days ago',
    unread: true,
    type: 'success',
  },
  {
    id: 3,
    text: 'Coordinator approved your application',
    time: '5 days ago',
    unread: true,
    type: 'info',
  },
  {
    id: 4,
    text: 'Your feedback survey is now available',
    time: '1 week ago',
    unread: false,
    type: 'info',
  },
  {
    id: 5,
    text: 'New deadline added for Report Submission',
    time: '2 weeks ago',
    unread: false,
    type: 'info',
  },
]

const dotColors = {
  urgent: 'bg-red-500',
  success: 'bg-green-500',
  info: 'bg-blue-500',
}

function NotificationItem({
  text,
  time,
  unread,
  type,
}: {
  text: string
  time: string
  unread?: boolean
  type?: 'urgent' | 'success' | 'info'
}) {
  return (
    <div
      className={`flex gap-3 py-3 border-b border-border/50 last:border-0 last:pb-0 ${
        unread ? 'bg-muted/50 -mx-3 px-3 rounded-md' : ''
      }`}
    >
      <div
        className={`mt-1 h-2 w-2 flex-shrink-0 rounded-full ${
          unread ? dotColors[type || 'info'] : 'bg-transparent'
        }`}
      />
      <div className='flex-1 min-w-0'>
        <div className={`text-sm ${unread ? 'font-medium' : 'text-muted-foreground'}`}>
          {text}
        </div>
        <div className='text-xs text-muted-foreground'>{time}</div>
      </div>
      {unread && (
        <Button size='sm' variant='ghost' className='h-8 w-8 p-0'>
          <CheckCheck className='h-4 w-4' />
        </Button>
      )}
    </div>
  )
}

export function Notifications() {
  const unreadCount = mockNotifications.filter((n) => n.unread).length

  return (
    <>
      <div className='mb-4 flex items-center justify-between space-y-2'>
        <div>
          <p className='text-sm text-muted-foreground'>Student Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>Notifications</h1>
        </div>
        {unreadCount > 0 && (
          <Button variant='outline' size='sm'>
            <Check className='mr-2 h-4 w-4' />
            Mark all as read
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className='pb-2'>
          <div className='flex items-center gap-3'>
            <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 dark:bg-red-950'>
              <Bell className='h-4 w-4 text-red-600' />
            </div>
            <div className='flex-1'>
              <CardTitle className='text-base'>All Notifications</CardTitle>
              <CardDescription>
                {unreadCount} unread
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {mockNotifications.map((notif) => (
            <NotificationItem
              key={notif.id}
              text={notif.text}
              time={notif.time}
              unread={notif.unread}
              type={notif.type as 'urgent' | 'success' | 'info'}
            />
          ))}
        </CardContent>
      </Card>
    </>
  )
}