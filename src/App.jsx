import { useChatData } from './chatQueries.js'
import { useChatUiStore } from './chatUiStore.js'
import './App.css'

export default function App() {
  const { data, isError, refetch } = useChatData()
  const activeChannelId = useChatUiStore((state) => state.activeChannelId)
  const setActiveChannelId = useChatUiStore((state) => state.setActiveChannelId)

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

  return (
    <main className="chat">
      <nav className="chat-channels" aria-labelledby="channels-heading">
        <h2 id="channels-heading">Каналы</h2>
        <ul>
          {channels.map(({ id, name }) => (
            <li key={id}>
              <button
                type="button"
                aria-pressed={id === activeChannel?.id}
                onClick={() => setActiveChannelId(id)}
              >
                # {name}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {activeChannel ? (
        <section className="chat-conversation" aria-labelledby="channel-heading">
          <h1 id="channel-heading"># {activeChannel.name}</h1>
          <div className="chat-history">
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
          <form className="chat-composer" onSubmit={(event) => event.preventDefault()}>
            <label htmlFor="message">Новое сообщение</label>
            <textarea id="message" name="message" rows={2} />
            <button type="submit" disabled>Отправить</button>
          </form>
        </section>
      ) : <p className="chat-status" role="status">Каналов пока нет.</p>}
    </main>
  )
}
