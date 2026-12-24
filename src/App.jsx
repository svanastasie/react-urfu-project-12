import { useNetwork } from '@mantine/hooks'
import { notifications } from '@mantine/notifications'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppState } from './appState.js'
import ChannelActions from './ChannelActions.jsx'
import ChannelNameDialog from './ChannelNameDialog.jsx'
import DeleteChannelDialog from './DeleteChannelDialog.jsx'
import MessageComposer from './MessageComposer.jsx'
import { useChatData } from './chatQueries.js'
import { useChatUiStore } from './chatUiStore.js'
import './App.css'

export default function App({ socket }) {
  const { t } = useTranslation()
  const { notificationStore } = useAppState()
  const { online } = useNetwork()
  const { data, errorUpdateCount, isError, refetch } = useChatData(socket)
  const activeChannelId = useChatUiStore((state) => state.activeChannelId)
  const setActiveChannelId = useChatUiStore((state) => state.setActiveChannelId)
  const activeModal = useChatUiStore((state) => state.activeModal)
  const setActiveModal = useChatUiStore((state) => state.setActiveModal)

  useEffect(() => {
    if (!isError || !online) {
      return
    }

    const id = 'chat-load-error'
    notifications.show({
      id,
      color: 'red',
      message: t('notifications.chatLoadError'),
      closeButtonProps: { 'aria-label': t('common.close') },
    }, notificationStore)

    return () => {
      notifications.hide(id, notificationStore)
    }
  }, [errorUpdateCount, isError, notificationStore, online, t])

  if (!data) {
    return (
      <main className="chat-status">
        {isError ? (
          <>
            <p>{t('chat.loadError')}</p>
            <button type="button" onClick={() => refetch()}>{t('chat.retry')}</button>
          </>
        ) : <p role="status">{t('chat.loading')}</p>}
      </main>
    )
  }

  const { channels, messages } = data
  const activeChannel = channels.find(({ id }) => id === activeChannelId)
    ?? channels.find(({ name }) => name === 'general')
    ?? channels[0]
  const activeChannelLabel = activeChannel && t('channels.displayName', { name: activeChannel.name })
  const channelMessages = messages.filter(({ channelId }) => channelId === activeChannel?.id)
  const modalChannel = channels.find(({ id, removable }) => removable && id === activeModal?.channelId)

  return (
    <main className="chat">
      <nav className="chat-channels" aria-labelledby="channels-heading">
        <h2 id="channels-heading">{t('channels.title')}</h2>
        <button type="button" title={t('channels.create.title')} onClick={() => setActiveModal({ type: 'createChannel' })}>
          {t('channels.create.trigger')}
        </button>
        <ul>
          {channels.map(({ id, name, removable }) => (
            <li key={id} className="channel-row">
              <button
                type="button"
                aria-label={t('channels.displayName', { name })}
                aria-pressed={id === activeChannel?.id}
                onClick={() => setActiveChannelId(id)}
              >
                {name}
              </button>
              {removable && (
                <ChannelActions
                  onRename={() => setActiveModal({ type: 'renameChannel', channelId: id })}
                  onDelete={() => setActiveModal({ type: 'deleteChannel', channelId: id })}
                />
              )}
            </li>
          ))}
        </ul>
      </nav>

      {activeChannel ? (
        <section className="chat-conversation" aria-labelledby="channel-heading">
          <h1 id="channel-heading" title={activeChannelLabel}>{activeChannelLabel}</h1>
          <div className="chat-history" role="region" aria-label={t('chat.history')} tabIndex={0}>
            {channelMessages.length ? (
              <ul aria-label={t('chat.messages')}>
                {channelMessages.map(({ id, username, body }) => (
                  <li key={id}>
                    <strong>{username}</strong>
                    <p>{body}</p>
                  </li>
                ))}
              </ul>
            ) : <p>{t('chat.emptyHistory')}</p>}
          </div>
          <MessageComposer channelId={activeChannel.id} />
        </section>
      ) : <p className="chat-status" role="status">{t('channels.empty')}</p>}
      {activeModal?.type === 'createChannel' && (
        <ChannelNameDialog key="createChannel" channels={channels} />
      )}
      {activeModal?.type === 'renameChannel' && modalChannel && (
        <ChannelNameDialog key={modalChannel.id} channels={channels} channel={modalChannel} />
      )}
      {activeModal?.type === 'deleteChannel' && modalChannel && (
        <DeleteChannelDialog key={modalChannel.id} channel={modalChannel} />
      )}
    </main>
  )
}
