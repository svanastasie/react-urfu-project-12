import { notifications } from '@mantine/notifications'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppState } from './appState.js'
import { useAuthStore } from './authStore.js'
import { useChatUiStore } from './chatUiStore.js'
import { filterProfanity } from './filterProfanity.js'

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

async function writeChatResource(resource, method, token, body) {
  const response = await fetch(`/api/v1/${resource}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(`${method} ${resource} failed: HTTP ${response.status}`)
  }

  return response.json()
}

async function updateChatData(queryClient, token, update) {
  const queryKey = chatQueryKey(token)
  const query = queryClient.getQueryCache().find({ queryKey, exact: true })

  if (query?.state.fetchStatus === 'fetching') {
    await query.promise?.catch(() => undefined)
  }

  queryClient.setQueryData(queryKey, (data) => data && update(data))
}

function appendChatItem(queryClient, token, resource, item) {
  return updateChatData(queryClient, token, (data) => {
    if (resource === 'messages' && !data.channels.some(({ id }) => id === item.channelId)) {
      return data
    }

    if (data[resource].some(({ id }) => id === item.id)) {
      return data
    }

    return { ...data, [resource]: [...data[resource], item] }
  })
}

function replaceChatChannel(queryClient, token, channel) {
  return updateChatData(queryClient, token, (data) => ({
    ...data,
    channels: data.channels.map((current) => current.id === channel.id ? channel : current),
  }))
}

async function removeChatChannel(queryClient, token, channelId, clearRemovedChannel) {
  await updateChatData(queryClient, token, (data) => ({
    ...data,
    channels: data.channels.filter(({ id }) => id !== channelId),
    messages: data.messages.filter(({ channelId: id }) => id !== channelId),
  }))

  clearRemovedChannel(channelId)
}

export function useChatData(socket) {
  const token = useAuthStore((state) => state.token)
  const clearRemovedChannel = useChatUiStore((state) => state.clearRemovedChannel)
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!socket || !token) {
      return
    }

    const handleNewMessage = (message) => {
      void appendChatItem(queryClient, token, 'messages', message)
    }

    const handleNewChannel = (channel) => {
      void appendChatItem(queryClient, token, 'channels', channel)
    }

    const handleRenameChannel = (channel) => {
      void replaceChatChannel(queryClient, token, channel)
    }

    const handleRemoveChannel = ({ id }) => {
      void removeChatChannel(queryClient, token, id, clearRemovedChannel)
    }

    const handleConnect = async () => {
      const filters = { queryKey: chatQueryKey(token), exact: true }
      await queryClient.cancelQueries(filters)
      await queryClient.invalidateQueries(filters)
    }

    socket.on('newMessage', handleNewMessage)
    socket.on('newChannel', handleNewChannel)
    socket.on('renameChannel', handleRenameChannel)
    socket.on('removeChannel', handleRemoveChannel)
    socket.on('connect', handleConnect)

    return () => {
      socket.off('newMessage', handleNewMessage)
      socket.off('newChannel', handleNewChannel)
      socket.off('renameChannel', handleRenameChannel)
      socket.off('removeChannel', handleRemoveChannel)
      socket.off('connect', handleConnect)
    }
  }, [socket, token, queryClient, clearRemovedChannel])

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
    mutationFn: ({ token, ...message }) => writeChatResource('messages', 'POST', token, {
      ...message,
      body: filterProfanity(message.body),
    }),
    onSuccess: (message, { token }) => appendChatItem(queryClient, token, 'messages', message),
  })
}

export function useSaveChannel() {
  const queryClient = useQueryClient()
  const { notificationStore } = useAppState()
  const { t } = useTranslation()

  return useMutation({
    networkMode: 'always',
    mutationFn: ({ token, channelId, name }) => channelId
      ? writeChatResource(`channels/${encodeURIComponent(channelId)}`, 'PATCH', token, { name })
      : writeChatResource('channels', 'POST', token, { name }),
    onSuccess: async (channel, { token, channelId }) => {
      if (channelId) {
        await replaceChatChannel(queryClient, token, channel)
      } else {
        await appendChatItem(queryClient, token, 'channels', channel)
      }

      notifications.show({
        color: 'green',
        message: t(channelId ? 'notifications.channelRenamed' : 'notifications.channelCreated'),
        closeButtonProps: { 'aria-label': t('common.close') },
      }, notificationStore)
    },
  })
}

export function useDeleteChannel() {
  const queryClient = useQueryClient()
  const { notificationStore } = useAppState()
  const clearRemovedChannel = useChatUiStore((state) => state.clearRemovedChannel)
  const { t } = useTranslation()

  return useMutation({
    networkMode: 'always',
    mutationFn: ({ token, channelId }) => writeChatResource(`channels/${encodeURIComponent(channelId)}`, 'DELETE', token),
    onSuccess: async (_, { token, channelId }) => {
      await removeChatChannel(queryClient, token, channelId, clearRemovedChannel)

      notifications.show({
        color: 'green',
        message: t('notifications.channelDeleted'),
        closeButtonProps: { 'aria-label': t('common.close') },
      }, notificationStore)
    },
  })
}
