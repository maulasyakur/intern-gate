import { cn } from "@/lib/utils"

interface LogoProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
  variant?: "navbar" | "default"
}

export default function Logo({ className, variant = "default" }: LogoProps) {
  return (
    <div
      className={cn(
        "flex aspect-square max-w-16 min-w-8 shrink-0 items-center justify-center rounded-lg bg-accent p-2",
        className,
        variant === "navbar" && "bg-primary"
      )}
    >
      <svg
        viewBox="0 0 18 18"
        fill="none"
        className="stroke-linecap-round stroke-linejoin-round fill-none stroke-white stroke-[1.8]"
      >
        <rect
          x="1"
          y="1"
          width="7"
          height="7"
          rx="1.5"
          fill="white"
          opacity=".9"
        ></rect>
        <rect
          x="10"
          y="1"
          width="7"
          height="7"
          rx="1.5"
          fill="white"
          opacity=".6"
        ></rect>
        <rect
          x="1"
          y="10"
          width="7"
          height="7"
          rx="1.5"
          fill="white"
          opacity=".6"
        ></rect>
        <rect
          x="10"
          y="10"
          width="7"
          height="7"
          rx="1.5"
          fill="white"
          opacity=".9"
        ></rect>
      </svg>
    </div>
  )
}
