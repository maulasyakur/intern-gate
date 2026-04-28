import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useState, useMemo, useEffect } from "react"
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
import { registrationsApi, type PendingRegistration } from "@/features/registrations-api"
import { toast } from "sonner"

export const Route = createFileRoute("/_authenticated/coordinator/pending-applications/")({
  component: PendingApplicationsPage,
})

const columnHelper = createColumnHelper<PendingRegistration>()

function PendingApplicationsPage() {
  const navigate = useNavigate()
  const [applications, setApplications] = useState<PendingRegistration[]>([])
  const [loading, setLoading] = useState(true)
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])

  useEffect(() => {
    registrationsApi.getPending()
      .then(setApplications)
      .catch(() => toast.error("Failed to load pending applications."))
      .finally(() => setLoading(false))
  }, [])

  const columns = useMemo(
    () => [
      columnHelper.accessor("companyName", {
        header: "Company",
        cell: ({ getValue }) => <span className="text-sm font-medium">{getValue()}</span>,
      }),
      columnHelper.accessor("companyAddress", {
        header: "Address",
        cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
      }),
      columnHelper.accessor("supervisorEmail", {
        header: "Supervisor Email",
        cell: ({ getValue }) => <span className="text-sm text-blue-600">{getValue()}</span>,
      }),
      columnHelper.accessor("startDate", {
        header: "Start",
        cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
      }),
      columnHelper.accessor("endDate", {
        header: "End",
        cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
      }),
      columnHelper.accessor("createdAt", {
        header: "Submitted",
        cell: ({ getValue }) => <span className="text-sm">{getValue().slice(0, 10)}</span>,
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
                  to: "/coordinator/pending-applications/$registrationId",
                  params: { registrationId: String(row.original.id) },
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
    data: applications,
    columns,
    state: { columnFilters },
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="m-4 space-y-4 md:m-10">
      <div>
        <h1 className="text-xl font-bold">Pending Applications</h1>
        <p className="text-sm text-muted-foreground">
          Applications submitted by students awaiting coordinator review
        </p>
      </div>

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
                      : flexRender(header.column.columnDef.header, header.getContext())}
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
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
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
                  No pending applications.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}