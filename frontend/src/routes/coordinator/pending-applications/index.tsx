import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/coordinator/pending-applications/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/coordinator/pending-applications/"!</div>
}
