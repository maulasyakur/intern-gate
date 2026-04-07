import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/student/register-internship')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/student/register-internship"!</div>
}
