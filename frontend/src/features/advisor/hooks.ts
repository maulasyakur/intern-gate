import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { $api } from '@/lib/api'
import type { components } from '@/types/api-typegen'

type AdvisorCommitmentResponseDTO = components['schemas']['AdvisorCommitmentResponseDTO']

export function usePendingCommitments() {
  return useQuery({
    queryKey: ['pending-commitments'],
    queryFn: async () => {
      const { data, error } = await $api.GET('/api/v1/advisor/commitments/pending')
      if (error) throw new Error('Failed to fetch pending commitments')
      return data ?? []
    },
  })
}

export function useRevisionCommitments() {
  return useQuery({
    queryKey: ['revision-commitments'],
    queryFn: async () => {
      const { data, error } = await $api.GET('/api/v1/advisor/commitments/revision')
      if (error) throw new Error('Failed to fetch revision commitments')
      return data ?? []
    },
  })
}

export function useApproveCommitment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      await $api.PUT('/api/v1/advisor/commitments/{id}/approve', {
        params: { path: { id } },
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-commitments'] })
      queryClient.invalidateQueries({ queryKey: ['revision-commitments'] })
    },
  })
}

export function useRejectCommitment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, feedback }: { id: number; feedback: string }) => {
      await $api.PUT('/api/v1/advisor/commitments/{id}/reject', {
        params: { path: { id } },
        body: { feedback },
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-commitments'] })
      queryClient.invalidateQueries({ queryKey: ['revision-commitments'] })
    },
  })
}

export function useRequestRevision() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, feedback }: { id: number; feedback: string }) => {
      await $api.PUT('/api/v1/advisor/commitments/{id}/revision', {
        params: { path: { id } },
        body: { feedback },
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-commitments'] })
      queryClient.invalidateQueries({ queryKey: ['revision-commitments'] })
    },
  })
}

export type { AdvisorCommitmentResponseDTO }
