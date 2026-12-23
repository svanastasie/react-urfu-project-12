import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from './authStore.js'

const chatQueryKey = (token) => ['chat', token]

async function fetchChatResource(resource, token, signal) {
  const response = await fetch(`/api/v1/${resource}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  })

  if (!response.ok) {
    throw new Error(`Failed to load ${resource}: HTTP ${response.status}`)
  }

  return response.json()
}

export function useChatData() {
  const token = useAuthStore((state) => state.token)

  return useQuery({
    queryKey: chatQueryKey(token),
    enabled: Boolean(token),
    retry: false,
    queryFn: async ({ signal }) => {
      const [channels, messages] = await Promise.all([
        fetchChatResource('channels', token, signal),
        fetchChatResource('messages', token, signal),
      ])

      return { channels, messages }
    },
  })
}

export function useSendMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    networkMode: 'always',
    mutationFn: async ({ token, ...message }) => {
      const response = await fetch('/api/v1/messages', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      })

      if (!response.ok) {
        throw new Error(`Failed to send message: HTTP ${response.status}`)
      }

      return response.json()
    },
    onSuccess: async (message, { token }) => {
      const queryKey = chatQueryKey(token)
      await queryClient.cancelQueries({ queryKey, exact: true })
      queryClient.setQueryData(queryKey, (data) => {
        if (!data || data.messages.some(({ id }) => id === message.id)) {
          return data
        }

        return { ...data, messages: [...data.messages, message] }
      })
    },
  })
}
