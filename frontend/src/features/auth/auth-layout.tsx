import { Logo } from '@/assets/logo'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type AuthLayoutProps = {
  children: React.ReactNode
}

const mockAnnouncements = [
  {
    id: 1,
    date: '20 Mar 2026',
    title: 'BBM325 Application Period Open',
    body: '2025–2026 Spring internship applications are now being accepted as of March 20.',
  },
  {
    id: 2,
    date: '15 Mar 2026',
    title: 'BBM425 Report Submission Deadline',
    body: 'Internship reports for BBM425 are due by April 15, 2026.',
  },
  {
    id: 3,
    date: '01 Mar 2026',
    title: 'System Update',
    body: 'InternGate v2.1 is live. New multi-internship tracking dashboard added.',
  },
]

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className='container grid h-svh max-w-none items-center justify-center'>
      <div className='mx-auto flex w-full max-w-4xl flex-col justify-center gap-4 py-8 sm:p-8 md:grid md:grid-cols-2 md:items-start md:gap-4'>
        <div className='mb-4 flex items-center justify-center gap-2 md:col-span-2'>
          <Logo className='size-8' />
          <div className='min-w-0'>
            <span className='block truncate font-semibold'>Interngate</span>
            <span className='block truncate text-xs text-muted-foreground'>
              Hacettepe University Computer Engineering
            </span>
          </div>
        </div>
        {children}
        <Card>
          <CardHeader className='pb-3'>
            <div className='flex items-center justify-between'>
              <CardTitle className='text-base'>Announcements</CardTitle>
              <span className='rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-600 dark:bg-red-950 dark:text-red-300'>
                2 New
              </span>
            </div>
          </CardHeader>
          <CardContent className='space-y-4'>
            {mockAnnouncements.map((announcement) => (
              <div
                key={announcement.id}
                className='border-b border-border pb-3 last:border-0 last:pb-0'
              >
                <div className='text-xs text-muted-foreground'>
                  {announcement.date}
                </div>
                <div className='text-sm font-medium'>{announcement.title}</div>
                <div className='text-xs text-muted-foreground'>
                  {announcement.body}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
