"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

type DatePickerProps = {
  name?: string
  value?: Date
  defaultValue?: Date
  onChange?: (value: Date | undefined) => void
  placeholder?: string
  disabled?: boolean
  buttonClassName?: string
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
  className?: string
}

export function DatePicker({
  name,
  value,
  defaultValue,
  onChange,
  placeholder = "Pick a date",
  disabled,
  buttonClassName,
  buttonVariant = "outline",
  className,
}: DatePickerProps) {
  const [internalValue, setInternalValue] = React.useState<Date | undefined>(
    defaultValue
  )

  const selectedDate = value !== undefined ? value : internalValue

  React.useEffect(() => {
    if (value === undefined && defaultValue !== undefined) {
      setInternalValue(defaultValue)
    }
  }, [defaultValue, value])

  const handleSelect = (date?: Date) => {
    if (value === undefined) {
      setInternalValue(date)
    }

    onChange?.(date)
  }

  return (
    <div className={className}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={buttonVariant}
            data-empty={!selectedDate}
            className={
              "justify-start text-left font-normal data-[empty=true]:text-muted-foreground " +
              buttonClassName
            }
            disabled={disabled}
          >
            <CalendarIcon />
            {selectedDate ? (
              format(selectedDate, "PPP")
            ) : (
              <span>{placeholder}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleSelect}
            captionLayout="dropdown"
          />
        </PopoverContent>
      </Popover>
      {name ? (
        <input
          type="hidden"
          name={name}
          value={selectedDate ? selectedDate.toISOString() : ""}
        />
      ) : null}
    </div>
  )
}
