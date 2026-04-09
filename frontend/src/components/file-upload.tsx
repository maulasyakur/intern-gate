import { forwardRef, useRef, useState, useCallback } from "react"
import { cn } from "@/lib/utils"
import { UploadIcon, FileIcon, XIcon } from "lucide-react"

interface FileUploadProps extends Omit<
  React.ComponentProps<"input">,
  "type" | "onChange" | "value"
> {
  onChange?: (file: File | null) => void
  value?: File | null
  maxSizeLabel?: string
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(
  ({ className, onChange, value, accept, disabled, maxSizeLabel = "Max 5 MB", ...props }, ref) => {
    const inputRef = useRef<HTMLInputElement>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [internalFile, setInternalFile] = useState<File | null>(null)

    // Support both controlled (value prop) and uncontrolled usage
    const file = value !== undefined ? value : internalFile

    const handleFile = useCallback(
      (incoming: File | null) => {
        setInternalFile(incoming)
        onChange?.(incoming)
      },
      [onChange]
    )

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      handleFile(e.target.files?.[0] ?? null)
      // Reset so re-selecting the same file fires onChange again
      e.target.value = ""
    }

    const handleRemove = (e: React.MouseEvent) => {
      e.stopPropagation()
      handleFile(null)
    }

    const handleClick = () => {
      if (!disabled) inputRef.current?.click()
    }

    // ── Drag handlers ──────────────────────────────────────────────────────────

    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault()
      if (!disabled) setIsDragging(true)
    }

    const handleDragLeave = (e: React.DragEvent) => {
      // Only clear if leaving the zone entirely (not entering a child element)
      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
        setIsDragging(false)
      }
    }

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      if (disabled) return
      const dropped = e.dataTransfer.files?.[0] ?? null
      handleFile(dropped)
    }

    return (
      <>
        {/* Hidden real input */}
        <input
          ref={(node) => {
            // Merge forwarded ref + internal ref
            ;(
              inputRef as React.MutableRefObject<HTMLInputElement | null>
            ).current = node
            if (typeof ref === "function") ref(node)
            else if (ref) ref.current = node
          }}
          type="file"
          accept={accept}
          disabled={disabled}
          className="sr-only"
          onChange={handleInputChange}
          {...props}
        />

        {file ? (
          // ── Selected state ───────────────────────────────────────────────────
          <div
            className={cn(
              "flex items-center justify-between gap-3 rounded-lg border border-input bg-muted/40 px-4 py-3 transition-colors",
              disabled && "pointer-events-none opacity-50",
              className
            )}
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary/15">
                <FileIcon className="h-4 w-4 text-secondary" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatBytes(file.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemove}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              aria-label="Remove file"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        ) : (
          // ── Drop zone ────────────────────────────────────────────────────────
          <div
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled}
            onClick={handleClick}
            onKeyDown={(e) => e.key === "Enter" && handleClick()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors select-none",
              isDragging
                ? "border-secondary bg-secondary/8 text-secondary"
                : "border-input bg-muted/20 text-muted-foreground hover:border-secondary/50 hover:bg-secondary/5",
              disabled && "pointer-events-none cursor-not-allowed opacity-50",
              // aria-invalid styling — mirrors the original component
              "aria-invalid:border-destructive aria-invalid:bg-destructive/5",
              className
            )}
            {...(props["aria-invalid"]
              ? { "aria-invalid": props["aria-invalid"] }
              : {})}
          >
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                isDragging ? "bg-secondary/20" : "bg-muted"
              )}
            >
              <UploadIcon
                className={cn(
                  "h-5 w-5 transition-colors",
                  isDragging ? "text-secondary" : "text-muted-foreground"
                )}
              />
            </div>
            <div>
              <p className="text-sm font-medium">
                {isDragging
                  ? "Drop your file here"
                  : "Drag & drop your file here"}
              </p>
              <p className="mt-0.5 text-xs">
                or{" "}
                <span
                  className={cn(
                    "font-medium underline-offset-2 hover:underline",
                    isDragging ? "text-secondary" : "text-secondary/80"
                  )}
                >
                  click to browse
                </span>
              </p>
            </div>
            {accept && (
              <div className="flex gap-2 text-[11px]">
                {accept.split(",").map((type) => {
                  const label =
                    type.trim() === "application/pdf"
                      ? "PDF only"
                      : type.trim().startsWith(".")
                        ? type.trim().toUpperCase().slice(1)
                        : type.trim()
                  return (
                    <span
                      key={type}
                      className="rounded-md bg-muted px-2 py-0.5 font-medium text-muted-foreground"
                    >
                      {label}
                    </span>
                  )
                })}
                <span className="rounded-md bg-muted px-2 py-0.5 font-medium text-muted-foreground">
                  {maxSizeLabel}
                </span>
              </div>
            )}
          </div>
        )}
      </>
    )
  }
)

FileUpload.displayName = "FileUpload"
export { FileUpload }
export default FileUpload
