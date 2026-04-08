import { forwardRef } from "react"
import { cn } from "@/lib/utils"

interface FileUploadProps extends Omit<React.ComponentProps<"input">, "type" | "onChange" | "value"> {
  onChange?: (file: File | null) => void
  value?: File | null
}

const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(
  ({ className, onChange, value, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0] || null
      onChange?.(file)
    }

    return (
      <input
        type="file"
        ref={ref}
        className={cn(
          "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
          className
        )}
        onChange={handleChange}
        {...props}
      />
    )
  }
)

FileUpload.displayName = "FileUpload"

export { FileUpload }
export default FileUpload
