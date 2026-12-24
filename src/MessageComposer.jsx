import { useRef, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useAuthStore } from './authStore.js'
import { useSendMessage } from './chatQueries.js'

export default function MessageComposer({ channelId }) {
  const { t } = useTranslation()
  const token = useAuthStore((state) => state.token)
  const username = useAuthStore((state) => state.username)
  const [draft, setDraft] = useState('')
  const sendingRef = useRef(false)
  const { mutate: sendMessage, isPending, isError } = useSendMessage()
  const body = draft.trim()

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!token || !username || !body || sendingRef.current) {
      return
    }

    sendingRef.current = true
    sendMessage({ token, body, channelId, username }, {
      onSuccess: () => setDraft(''),
      onSettled: () => {
        sendingRef.current = false
      },
    })
  }

  if (!username) {
    return (
      <p className="chat-status">
        <Trans i18nKey="chat.composer.relogin" components={{ loginLink: <Link to="/login" /> }} />
      </p>
    )
  }

  return (
    <form className="chat-composer" onSubmit={handleSubmit}>
      <label htmlFor="message">{t('chat.composer.label')}</label>
      <textarea
        id="message"
        name="message"
        rows={2}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault()
            event.currentTarget.form.requestSubmit()
          }
        }}
        readOnly={isPending}
      />
      {isError && <p role="alert">{t('chat.composer.sendError')}</p>}
      <button type="submit" disabled={!body || isPending}>
        {t(isPending ? 'chat.composer.sending' : 'chat.composer.send')}
      </button>
    </form>
  )
}
