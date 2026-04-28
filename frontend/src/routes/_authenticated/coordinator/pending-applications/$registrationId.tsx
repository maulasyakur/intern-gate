import ReviewApplicationCards from "@/features/coordinator/pending-applications"
import { registrationsApi, type PendingRegistration } from "@/features/registrations-api"
import { createFileRoute } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { toast } from "sonner"

export const Route = createFileRoute(
  "/_authenticated/coordinator/pending-applications/$registrationId"
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { registrationId } = Route.useParams()
  const [registration, setRegistration] = useState<PendingRegistration | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    registrationsApi.getPending()
      .then((list) => {
        const found = list.find((r) => String(r.id) === registrationId)
        if (!found) toast.error("Registration not found.")
        setRegistration(found ?? null)
      })
      .catch(() => toast.error("Failed to load registration."))
      .finally(() => setLoading(false))
  }, [registrationId])

  if (loading) return <div className="p-8">Loading...</div>
  if (!registration) return <div className="p-8 text-destructive">Registration not found.</div>

  return <ReviewApplicationCards registration={registration} />
}