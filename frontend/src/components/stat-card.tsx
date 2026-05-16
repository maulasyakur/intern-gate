import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const colorClasses = {
  red: 'bg-red-100 dark:bg-red-950 text-red-600',
  amber: 'bg-amber-100 dark:bg-amber-950 text-amber-600',
  blue: 'bg-blue-100 dark:bg-blue-950 text-blue-600',
  green: 'bg-green-100 dark:bg-green-950 text-green-600',
  purple: 'bg-purple-100 dark:bg-purple-950 text-purple-600',
} as const

type StatCardColor = keyof typeof colorClasses

type StatCardProps = {
  label: string
  value: string | number
  sub?: string
  icon: React.ComponentType<{ className?: string }>
  color?: StatCardColor
}

export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  color,
}: StatCardProps) {
  return (
    <Card>
      <CardHeader className='flex flex-row items-center gap-4'>
        <Icon className='h-4 w-4 text-muted-foreground' />
        <CardTitle className='text-sm font-medium'>{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={color ? 'text-2xl font-bold' : 'text-2xl font-bold'}>
          {value}
        </div>
        {sub && <p className='text-xs text-muted-foreground'>{sub}</p>}
      </CardContent>
    </Card>
  )
}
