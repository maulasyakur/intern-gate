import { api } from "@/lib/api"

export interface AdvisorCommitment {
  id: number
  studentFirstName: string
  studentLastName: string
  studentEmail: string
  companyName: string
  companyAddress: string
  startDate: string
  endDate: string
  isMultidisciplinary: boolean
  commitmentDocumentPath: string | null
  status: string
  advisorFeedback: string | null
  createdAt: string
}

export const advisorApi = {
  getPending: async (): Promise<AdvisorCommitment[]> => {
    const res = await api.get("/advisor/commitments/pending")
    return res.data
  },

  getRevision: async (): Promise<AdvisorCommitment[]> => {
    const res = await api.get("/advisor/commitments/revision")
    return res.data
  },

  getDocument: async (id: number): Promise<Blob> => {
    const res = await api.get(`/advisor/commitments/${id}/document`, {
      responseType: "blob",
    })
    return res.data
  },

  approve: async (id: number): Promise<void> => {
    await api.put(`/advisor/commitments/${id}/approve`)
  },

  reject: async (id: number, feedback: string): Promise<void> => {
    await api.put(`/advisor/commitments/${id}/reject`, { feedback })
  },

  requestRevision: async (id: number, feedback: string): Promise<void> => {
    await api.put(`/advisor/commitments/${id}/revision`, { feedback })
  },
}