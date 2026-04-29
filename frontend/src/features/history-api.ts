import { $api } from '@/lib/api'

export interface Registration {
  id: number
  companyName: string
  companyAddress: string
  supervisorEmail: string
  startDate: string
  endDate: string
  status: string
  internshipType?: string
  coordinatorFeedback?: string
  supervisorFeedback?: string
  createdAt: string
}

export interface InternshipReport {
  id: number
  registrationId: number
  companyName: string
  originalFileName: string
  fileSize: number
  status: string
  submittedAt: string
}

export async function getRegistrations(): Promise<Registration[]> {
  const { data, error } = await $api.GET('/api/v1/registrations/my')
  if (error || !data) return []
  return data as Registration[]
}

export async function getMyReports(): Promise<InternshipReport[]> {
  const { data, error } = await $api.GET('/api/v1/reports/my')
  if (error || !data) return []
  return data as InternshipReport[]
}