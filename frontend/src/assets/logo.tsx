import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function Logo({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 18 18'
      fill='accent'
      className={cn('size-6', className)}
      strokeLinecap='round'
      strokeLinejoin='round'
      stroke='white'
      height={24}
      width={24}
      {...props}
    >
      <rect
        x='1'
        y='1'
        width='7'
        height='7'
        rx='1.5'
        fill='white'
        opacity='.9'
      ></rect>
      <rect
        x='10'
        y='1'
        width='7'
        height='7'
        rx='1.5'
        fill='white'
        opacity='.6'
      ></rect>
      <rect
        x='1'
        y='10'
        width='7'
        height='7'
        rx='1.5'
        fill='white'
        opacity='.6'
      ></rect>
      <rect
        x='10'
        y='10'
        width='7'
        height='7'
        rx='1.5'
        fill='white'
        opacity='.9'
      ></rect>
    </svg>
  )
}
