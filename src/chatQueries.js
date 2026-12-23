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

async function postChatResource(resource, token, body) {
  const response = await fetch(`/api/v1/${resource}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(`Failed to create ${resource}: HTTP ${response.status}`)
  }

  return response.json()
}

async function appendChatItem(queryClient, token, resource, item) {
  const queryKey = chatQueryKey(token)
  const query = queryClient.getQueryCache().find({ queryKey, exact: true })

  if (query?.state.fetchStatus === 'fetching') {
    await query.promise?.catch(() => undefined)
  }

  queryClient.setQueryData(queryKey, (data) => {
    if (!data || data[resource].some(({ id }) => id === item.id)) {
      return data
    }

    return { ...data, [resource]: [...data[resource], item] }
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
      void appendChatItem(queryClient, token, 'messages', message)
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
    mutationFn: ({ token, ...message }) => postChatResource('messages', token, message),
    onSuccess: (message, { token }) => appendChatItem(queryClient, token, 'messages', message),
  })
}

export function useCreateChannel() {
  const queryClient = useQueryClient()

  return useMutation({
    networkMode: 'always',
    mutationFn: ({ token, name }) => postChatResource('channels', token, { name }),
    onSuccess: (channel, { token }) => appendChatItem(queryClient, token, 'channels', channel),
  })
}
