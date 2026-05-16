import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

type Column<T> = {
  header: string
  cell: (item: T) => React.ReactNode
  className?: string
  headerClassName?: string
}

type SimpleTableProps<T> = {
  data: T[]
  columns: Column<T>[]
  rowKey: ((item: T) => string | number) | keyof T
  onRowClick?: (item: T) => void
  selectedId?: string | number | null
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  emptyMessage?: string
  skeletonRows?: number
  className?: string
}

function getRowId<T>(
  item: T,
  rowKey: SimpleTableProps<T>['rowKey'],
): string {
  if (typeof rowKey === 'function') return String(rowKey(item))
  return String((item as Record<string, unknown>)[rowKey as string])
}

export function SimpleTable<T>({
  data,
  columns,
  rowKey,
  onRowClick,
  selectedId,
  isLoading,
  error,
  onRetry,
  emptyMessage = 'No data found',
  skeletonRows = 3,
  className,
}: SimpleTableProps<T>) {
  const colSpan = columns.length

  return (
    <div className='min-w-0 overflow-x-auto'>
      <Table className={className}>
        <TableHeader>
          <TableRow>
            {columns.map((col, i) => (
              <TableHead key={i} className={col.headerClassName}>
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: skeletonRows }).map((_, rowIdx) => (
                <TableRow key={rowIdx}>
                  {columns.map((_, colIdx) => (
                    <TableCell key={colIdx}>
                      <Skeleton className='h-4 w-full' />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : error
              ? (
                <TableRow>
                  <TableCell
                    colSpan={colSpan}
                    className='py-8 text-center'
                  >
                    <div className='space-y-2'>
                      <p className='text-sm text-muted-foreground'>
                        {error}
                      </p>
                      {onRetry && (
                        <Button
                          size='sm'
                          variant='outline'
                          onClick={onRetry}
                        >
                          Retry
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )
              : data.length === 0
                ? (
                  <TableRow>
                    <TableCell
                      colSpan={colSpan}
                      className='py-8 text-center text-muted-foreground'
                    >
                      {emptyMessage}
                    </TableCell>
                  </TableRow>
                )
                : data.map((item) => {
                    const id = getRowId(item, rowKey)
                    return (
                      <TableRow
                        key={id}
                        className={cn(onRowClick && 'cursor-pointer')}
                        data-state={
                          selectedId != null && String(selectedId) === id
                            ? 'selected'
                            : undefined
                        }
                        onClick={
                          onRowClick ? () => onRowClick(item) : undefined
                        }
                      >
                        {columns.map((col, i) => (
                          <TableCell key={i} className={col.className}>
                            {col.cell(item)}
                          </TableCell>
                        ))}
                      </TableRow>
                    )
                  })}
        </TableBody>
      </Table>
    </div>
  )
}
