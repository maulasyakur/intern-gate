import { api } from "@/lib/api"

export interface ReportResponse {
  id: number
  registrationId: number
  companyName: string
  originalFileName: string
  fileSize: number
  status: string
  submittedAt: string
}

export const reportsApi = {
  submit: async (registrationId: number, file: File): Promise<ReportResponse> => {
    const formData = new FormData()
    formData.append("registrationId", String(registrationId))
    formData.append("file", file)
    const res = await api.post("/reports", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    return res.data
  },

  getMyReports: async (): Promise<ReportResponse[]> => {
    const res = await api.get("/reports/my")
    return res.data
  },
}
