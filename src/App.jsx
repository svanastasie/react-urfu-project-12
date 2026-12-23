import ChannelActions from './ChannelActions.jsx'
import ChannelNameDialog from './ChannelNameDialog.jsx'
import DeleteChannelDialog from './DeleteChannelDialog.jsx'
import MessageComposer from './MessageComposer.jsx'
import { useChatData } from './chatQueries.js'
import { useChatUiStore } from './chatUiStore.js'
import './App.css'

export default function App({ socket }) {
  const { data, isError, refetch } = useChatData(socket)
  const activeChannelId = useChatUiStore((state) => state.activeChannelId)
  const setActiveChannelId = useChatUiStore((state) => state.setActiveChannelId)
  const activeModal = useChatUiStore((state) => state.activeModal)
  const setActiveModal = useChatUiStore((state) => state.setActiveModal)

  if (!data) {
    return (
      <main className="chat-status">
        {isError ? (
          <>
            <p role="alert">Не удалось загрузить данные чата.</p>
            <button type="button" onClick={() => refetch()}>Повторить</button>
          </>
        ) : <p role="status">Загрузка чата…</p>}
      </main>
    )
  }

  const { channels, messages } = data
  const activeChannel = channels.find(({ id }) => id === activeChannelId)
    ?? channels.find(({ name }) => name === 'general')
    ?? channels[0]
  const channelMessages = messages.filter(({ channelId }) => channelId === activeChannel?.id)
  const modalChannel = channels.find(({ id, removable }) => removable && id === activeModal?.channelId)

  return (
    <main className="chat">
      <nav className="chat-channels" aria-labelledby="channels-heading">
        <h2 id="channels-heading">Каналы</h2>
        <button type="button" onClick={() => setActiveModal({ type: 'createChannel' })}>
          Добавить канал
        </button>
        <ul>
          {channels.map(({ id, name, removable }) => (
            <li key={id} className="channel-row">
              <button
                type="button"
                aria-pressed={id === activeChannel?.id}
                onClick={() => setActiveChannelId(id)}
              >
                # {name}
              </button>
              {removable && (
                <ChannelActions
                  name={name}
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
          <h1 id="channel-heading" title={`# ${activeChannel.name}`}># {activeChannel.name}</h1>
          <div className="chat-history" role="region" aria-label="История сообщений" tabIndex={0}>
            {channelMessages.length ? (
              <ul aria-label="Сообщения">
                {channelMessages.map(({ id, username, body }) => (
                  <li key={id}>
                    <strong>{username}</strong>
                    <p>{body}</p>
                  </li>
                ))}
              </ul>
            ) : <p>Пока нет сообщений.</p>}
          </div>
          <MessageComposer channelId={activeChannel.id} />
        </section>
      ) : <p className="chat-status" role="status">Каналов пока нет.</p>}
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
