import { useState } from 'react'
import { Link } from 'react-router'
import { useAuthStore } from './authStore.js'
import { useSendMessage } from './chatQueries.js'

export default function MessageComposer({ channelId }) {
  const token = useAuthStore((state) => state.token)
  const username = useAuthStore((state) => state.username)
  const [draft, setDraft] = useState('')
  const { mutate: sendMessage, isPending, isError } = useSendMessage()
  const body = draft.trim()

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!token || !username || !body || isPending) {
      return
    }

    sendMessage({ token, body, channelId, username }, {
      onSuccess: () => setDraft(''),
    })
  }

  if (!username) {
    return (
      <p className="chat-status">
        <Link to="/login">Войдите заново</Link>, чтобы отправлять сообщения.
      </p>
    )
  }

  return (
    <form className="chat-composer" onSubmit={handleSubmit}>
      <label htmlFor="message">Новое сообщение</label>
      <textarea
        id="message"
        name="message"
        rows={2}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        readOnly={isPending}
      />
      {isError && <p role="alert">Не удалось отправить сообщение.</p>}
      <button type="submit" disabled={!body || isPending}>Отправить</button>
    </form>
  )
}
