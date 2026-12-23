import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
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

async function addChatMessage(queryClient, token, message) {
  const queryKey = chatQueryKey(token)
  const query = queryClient.getQueryCache().find({ queryKey, exact: true })

  if (query?.state.fetchStatus === 'fetching') {
    await query.promise?.catch(() => undefined)
  }

  queryClient.setQueryData(queryKey, (data) => {
    if (!data || data.messages.some(({ id }) => id === message.id)) {
      return data
    }

    return { ...data, messages: [...data.messages, message] }
  })
}

export function useChatData(socket) {
  const token = useAuthStore((state) => state.token)
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!socket || !token) {
      return
    }

    const handleNewMessage = (message) => {
      void addChatMessage(queryClient, token, message)
    }

    const handleConnect = async () => {
      const filters = { queryKey: chatQueryKey(token), exact: true }
      await queryClient.cancelQueries(filters)
      await queryClient.invalidateQueries(filters)
    }

    socket.on('newMessage', handleNewMessage)
    socket.on('connect', handleConnect)

    return () => {
      socket.off('newMessage', handleNewMessage)
      socket.off('connect', handleConnect)
    }
  }, [socket, token, queryClient])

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
    onSuccess: (message, { token }) => addChatMessage(queryClient, token, message),
  })
}
