import { useState, useRef } from "react"
import { Sun, Moon, Monitor } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

type Theme = "light" | "dark" | "system"

interface ThemeToggleProps {
  variant?: "sidebar" | "floating"
}

const options: { value: Theme; icon: React.ReactNode; label: string; display: string }[] = [
  { value: "light", icon: <Sun className="h-4 w-4" />, label: "Light", display: "Light theme" },
  { value: "system", icon: <Monitor className="h-4 w-4" />, label: "System", display: "System theme" },
  { value: "dark", icon: <Moon className="h-4 w-4" />, label: "Dark", display: "Dark theme" },
]

export function ThemeToggle({ variant = "floating" }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme()

  if (variant === "floating") {
    const current = options.find((o) => o.value === theme) ?? options[0]
    const next = options[(options.indexOf(current) + 1) % options.length]
    const [label, setLabel] = useState<string | null>(null)
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const handleClick = () => {
      setTheme(next.value)
      setLabel(next.display)
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setLabel(null), 2000)
    }

    return (
      <div className="flex flex-col items-center gap-1.5">
        <button
          onClick={handleClick}
          title={`Switch to ${next.label} mode`}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition-colors hover:text-foreground"
        >
          {current.icon}
        </button>
        <span
          className={cn(
            "text-[10px] text-muted-foreground transition-opacity duration-300",
            label ? "opacity-100" : "opacity-0",
          )}
        >
          {label ?? current.display}
        </span>
      </div>
    )
  }

  return (
    <div className="flex w-full items-center rounded-lg border border-border bg-muted/50 p-0.5">
      {options.map(({ value, icon, label }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors",
            theme === value
              ? "bg-background text-foreground shadow-[0_1px_3px_rgba(0,0,0,0.1)]"
              : "text-muted-foreground hover:text-foreground",
          )}
          title={label}
        >
          {icon}
          <span>{label}</span>
        </button>
      ))}
    </div>
  )
}
