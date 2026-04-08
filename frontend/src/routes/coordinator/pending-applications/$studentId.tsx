import ReviewApplicationCards from "@/features/coordinator/pending-applications"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute(
  "/coordinator/pending-applications/$studentId"
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { studentId } = Route.useParams()

  return <ReviewApplicationCards studentId={studentId} />
}
