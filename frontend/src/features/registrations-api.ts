import { api } from "@/lib/api"
import { format } from "date-fns"

export interface SubmitRegistrationPayload {
  companyName: string
  companyAddress: string
  supervisorEmail: string
  startDate: string
  endDate: string
}

export interface RegistrationResponse {
  id: number
  companyName: string
  companyAddress: string
  supervisorEmail: string
  startDate: string
  endDate: string
  status: string
  coordinatorFeedback: string | null
  supervisorFeedback: string | null
  createdAt: string
}

export interface PendingRegistration {
  id: number
  companyName: string
  companyAddress: string
  supervisorEmail: string
  startDate: string
  endDate: string
  status: string
  coordinatorFeedback: string | null
  createdAt: string
  updatedAt: string
}

export const registrationsApi = {
  submit: async (payload: SubmitRegistrationPayload): Promise<RegistrationResponse> => {
    const res = await api.post("/registrations", payload)
    return res.data
  },

  getMyRegistrations: async (): Promise<RegistrationResponse[]> => {
    const res = await api.get("/registrations/my")
    return res.data
  },

  withdraw: async (id: number): Promise<void> => {
    await api.delete(`/registrations/${id}`)
  },

  getPending: async (): Promise<PendingRegistration[]> => {
    const res = await api.get("/registrations/pending")
    return res.data
  },

  approve: async (id: number): Promise<void> => {
    await api.put(`/registrations/${id}/approve`)
  },

  reject: async (id: number, feedback: string): Promise<void> => {
    await api.put(`/registrations/${id}/reject`, { status: "REJECTED", feedback })
  },

  requestRevision: async (id: number, feedback: string): Promise<void> => {
    await api.put(`/registrations/${id}/revision`, { status: "REVISION_REQUIRED", feedback })
  },
}

export function formatDateForApi(date: Date): string {
  return format(date, "yyyy-MM-dd")
}