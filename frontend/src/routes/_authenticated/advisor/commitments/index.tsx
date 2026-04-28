import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useState, useMemo, useEffect } from "react"
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { advisorApi, type AdvisorCommitment } from "@/features/advisor-api"
import { toast } from "sonner"

export const Route = createFileRoute("/_authenticated/advisor/commitments/")({
  component: CommitmentsPage,
})

const columnHelper = createColumnHelper<AdvisorCommitment>()

function CommitmentsPage() {
  const navigate = useNavigate()
  const [pending, setPending] = useState<AdvisorCommitment[]>([])
  const [revision, setRevision] = useState<AdvisorCommitment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([advisorApi.getPending(), advisorApi.getRevision()])
      .then(([p, r]) => {
        setPending(p)
        setRevision(r)
      })
      .catch(() => toast.error("Failed to load commitments."))
      .finally(() => setLoading(false))
  }, [])

  const columns = useMemo(
    () => [
      columnHelper.accessor("studentFirstName", {
        header: "Student",
        cell: ({ row }) => (
          <span className="text-sm font-medium">
            {row.original.studentFirstName} {row.original.studentLastName}
          </span>
        ),
      }),
      columnHelper.accessor("studentEmail", {
        header: "Email",
        cell: ({ getValue }) => (
          <span className="text-sm text-blue-600">{getValue()}</span>
        ),
      }),
      columnHelper.accessor("companyName", {
        header: "Company",
        cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
      }),
      columnHelper.accessor("startDate", {
        header: "Start",
        cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
      }),
      columnHelper.accessor("endDate", {
        header: "End",
        cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
      }),
      columnHelper.display({
        id: "actions",
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={() =>
                navigate({
                  to: "/advisor/commitments/$commitmentId",
                  params: { commitmentId: String(row.original.id) },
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
    data: pending,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  const revisionTable = useReactTable({
    data: revision,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="m-4 space-y-4 md:m-10">
      <div>
        <h1 className="text-xl font-bold">Multidisciplinary Commitments</h1>
        <p className="text-sm text-muted-foreground">
          Review commitment documents from 3rd-year students
        </p>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">
            Pending ({pending.length})
          </TabsTrigger>
          <TabsTrigger value="revision">
            Revision Requested ({revision.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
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
                      No pending commitments.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="revision">
          <div className="rounded-lg border bg-background">
            <Table>
              <TableHeader>
                {revisionTable.getHeaderGroups().map((hg) => (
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
                {revisionTable.getRowModel().rows.length ? (
                  revisionTable.getRowModel().rows.map((row) => (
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
                      No commitments requiring revision.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}