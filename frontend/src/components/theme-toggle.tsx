import { Sun, Moon, Monitor } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

type Theme = "light" | "dark" | "system"

interface ThemeToggleProps {
  variant?: "sidebar" | "floating"
}

const options: { value: Theme; icon: React.ReactNode; label: string }[] = [
  { value: "light", icon: <Sun className="h-4 w-4" />, label: "Light" },
  { value: "system", icon: <Monitor className="h-4 w-4" />, label: "System" },
  { value: "dark", icon: <Moon className="h-4 w-4" />, label: "Dark" },
]

export function ThemeToggle({ variant = "floating" }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme()

  return (
    <div
      className={cn(
        "flex items-center rounded-lg border border-border bg-muted/50 p-0.5",
        variant === "sidebar" && "w-full",
      )}
    >
      {options.map(({ value, icon, label }) => {
        const isActive = theme === value
        return (
          <button
            key={value}
            onClick={() => setTheme(value)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors",
              isActive
                ? "bg-background text-foreground shadow-[0_1px_3px_rgba(0,0,0,0.1)]"
                : "text-muted-foreground hover:text-foreground",
            )}
            title={label}
          >
            {icon}
            {variant === "sidebar" && <span>{label}</span>}
          </button>
        )
      })}
    </div>
  )
}
