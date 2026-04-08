import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useState, useMemo } from "react"
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  flexRender,
  createColumnHelper,
  type ColumnFiltersState,
} from "@tanstack/react-table"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"

export const Route = createFileRoute("/coordinator/pending-applications/")({
  component: PendingApplicationsPage,
})

// ─── Types ────────────────────────────────────────────────────────────────────

type Course = "BBM325" | "BBM425"

interface Application {
  studentId: string
  initials: string
  fullName: string
  studentNumber: string
  company: string
  companyIsLink: boolean
  course: Course
  durationDays: number
  submittedAt: string
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const applications: Application[] = [
  {
    studentId: "b21000001",
    initials: "A.Y",
    fullName: "A*** Y****",
    studentNumber: "b21000001",
    company: "EvilCorp Inc",
    companyIsLink: false,
    course: "BBM325",
    durationDays: 30,
    submittedAt: "20 Mar 2026",
  },
  {
    studentId: "b21000042",
    initials: "M.K",
    fullName: "M*** K***",
    studentNumber: "b21000042",
    company: "Black Mesa Research Facilities",
    companyIsLink: false,
    course: "BBM425",
    durationDays: 25,
    submittedAt: "19 Mar 2026",
  },
  {
    studentId: "b21000088",
    initials: "E.Ş",
    fullName: "E*** Ş***",
    studentNumber: "b21000088",
    company: "Abstergo Industries",
    companyIsLink: true,
    course: "BBM325",
    durationDays: 30,
    submittedAt: "18 Mar 2026",
  },
  {
    studentId: "b22000015",
    initials: "B.A",
    fullName: "B*** A***",
    studentNumber: "b22000015",
    company: "Aperture Science",
    companyIsLink: false,
    course: "BBM325",
    durationDays: 20,
    submittedAt: "18 Mar 2026",
  },
]

// ─── Column helper ────────────────────────────────────────────────────────────

const columnHelper = createColumnHelper<Application>()

// ─── Sub-components ───────────────────────────────────────────────────────────

function StudentAvatar({ initials }: { initials: string }) {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e8eaf6] text-xs font-semibold text-[#3949ab]">
      {initials}
    </div>
  )
}

function CourseBadge({ course }: { course: Course }) {
  const isLink = course === "BBM325"
  return (
    <span
      className={`text-sm font-medium ${isLink ? "text-[#3949ab]" : "text-muted-foreground"}`}
    >
      {course}
    </span>
  )
}

// ─── Filter tabs ──────────────────────────────────────────────────────────────

const FILTERS = ["All", "BBM325", "BBM425"] as const
type Filter = (typeof FILTERS)[number]

// ─── Page component ───────────────────────────────────────────────────────────

function PendingApplicationsPage() {
  const navigate = useNavigate()
  const [activeFilter, setActiveFilter] = useState<Filter>("All")
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])

  const filteredData = useMemo(() => {
    if (activeFilter === "All") return applications
    return applications.filter((a) => a.course === activeFilter)
  }, [activeFilter])

  const columns = useMemo(
    () => [
      columnHelper.accessor("fullName", {
        header: "Student",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <StudentAvatar initials={row.original.initials} />
            <div className="flex flex-col">
              <span className="text-sm font-medium">
                {row.original.fullName}
              </span>
              <span className="text-xs text-muted-foreground">
                {row.original.studentNumber}
              </span>
            </div>
          </div>
        ),
      }),
      columnHelper.accessor("company", {
        header: "Company",
        cell: ({ getValue, row }) =>
          row.original.companyIsLink ? (
            <span className="cursor-pointer text-sm text-[#3949ab] hover:underline">
              {getValue()}
            </span>
          ) : (
            <span className="text-sm">{getValue()}</span>
          ),
      }),
      columnHelper.accessor("course", {
        header: "Course",
        cell: ({ getValue }) => <CourseBadge course={getValue()} />,
        filterFn: "equalsString",
      }),
      columnHelper.accessor("durationDays", {
        header: "Duration",
        cell: ({ getValue }) => (
          <span className="text-sm">{getValue()} days</span>
        ),
      }),
      columnHelper.accessor("submittedAt", {
        header: "Submitted",
        cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
      }),
      columnHelper.display({
        id: "actions",
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button
              size="sm"
              className="bg-[#c62828] text-white hover:bg-[#b71c1c]"
              onClick={() =>
                navigate({
                  to: "/coordinator/pending-applications/$studentId",
                  params: { studentId: row.original.studentId },
                })
              }
            >
              Review
            </Button>
          </div>
        ),
      }),
    ],
    [navigate]
  )

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { columnFilters },
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  const counts = useMemo(
    () => ({
      All: applications.length,
      BBM325: applications.filter((a) => a.course === "BBM325").length,
      BBM425: applications.filter((a) => a.course === "BBM425").length,
    }),
    []
  )

  return (
    <div className="m-4 space-y-4 md:m-10">
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-bold">Pending Applications</h1>
          <p className="text-sm text-muted-foreground">
            Applications submitted by students awaiting coordinator review
          </p>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-2">
          {FILTERS.map((f) => {
            const isActive = activeFilter === f
            return (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#1e2a4a] text-white"
                    : "border border-input bg-background text-muted-foreground hover:bg-muted"
                }`}
              >
                {f === "All" ? `All (${counts.All})` : f}
              </button>
            )
          })}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id} className="hover:bg-transparent">
                {hg.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  No pending applications for this course.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
