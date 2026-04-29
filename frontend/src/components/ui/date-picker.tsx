'use client'

import { format } from 'date-fns'
import { ChevronDownIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface DatePickerProps {
  date?: Date
  onDateChange?: (date: Date | undefined) => void
  disabled?: boolean
}

export default function DatePicker({
  date,
  onDateChange,
  disabled,
}: DatePickerProps) {
  const handleDateChange = onDateChange

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          data-empty={!date}
          className='justify-between text-left font-normal data-[empty=true]:text-muted-foreground'
          disabled={disabled}
        >
          {date ? format(date, 'PPP') : <span>Pick a date</span>}
          <ChevronDownIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0' align='center'>
        <Calendar
          mode='single'
          selected={date}
          onSelect={handleDateChange}
          defaultMonth={date}
          disabled={disabled}
        />
      </PopoverContent>
    </Popover>
  )
}
