import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/student/")({
  component: RouteComponent,
})

function RouteComponent() {
  return <div className="p-4">Test</div>
}
