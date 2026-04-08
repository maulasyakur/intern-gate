import { useEffect, useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { registrationsApi, type RegistrationResponse } from "@/features/registrations-api"
import { toast } from "sonner"

export const Route = createFileRoute("/student/my-internships")({
  component: MyApplicationPage,
})


function RouteComponent() {
  const [registrations, setRegistrations] = useState<RegistrationResponse[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    registrationsApi.getMyRegistrations()
      .then(setRegistrations)
      .catch(() => toast.error("Failed to load registrations."))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="p-8">
      <h1 className="text-xl font-bold mb-4">My Internships</h1>
      {registrations.length === 0 ? (
        <p className="text-muted-foreground">No registrations yet.</p>
      ) : (
        <ul className="space-y-2">
          {registrations.map((r) => (
            <li key={r.id} className="border rounded p-4">
              <div className="font-medium">{r.companyName}</div>
              <div className="text-sm text-muted-foreground">{r.startDate} → {r.endDate}</div>
              <div className="text-sm">{r.status}</div>
              {r.coordinatorFeedback && <div className="text-sm text-yellow-600">{r.coordinatorFeedback}</div>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
