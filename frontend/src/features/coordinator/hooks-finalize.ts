import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { $api } from '@/lib/api'
import type { components } from '@/types/api-typegen'

type FinalizationResponseDTO = components['schemas']['FinalizationResponseDTO']
type FinalizationRequestDTO = components['schemas']['FinalizationRequestDTO']

export function useEvaluatedRegistrations() {
  return useQuery({
    queryKey: ['evaluated-registrations'],
    queryFn: async () => {
      const { data, error } = await $api.GET('/api/v1/registrations/evaluated')
      if (error) throw new Error('Failed to fetch evaluated registrations')
      return data ?? []
    },
  })
}

export function useRegistrationDocuments(id: number) {
  return useQuery({
    queryKey: ['registration-documents', id],
    queryFn: async () => {
      const { data, error } = await $api.GET('/api/v1/registrations/{id}/documents', {
        params: { path: { id } },
      })
      if (error) throw new Error('Failed to fetch registration documents')
      return data
    },
    enabled: !!id,
  })
}

export function useFinalizeInternship() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: number
      body: FinalizationRequestDTO
    }) => {
      await $api.PUT('/api/v1/registrations/{id}/finalize', {
        params: { path: { id } },
        body,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['evaluated-registrations'] })
      queryClient.invalidateQueries({ queryKey: ['pending-registrations'] })
    },
  })
}

export type { FinalizationResponseDTO, FinalizationRequestDTO }
