import { useRef } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import ChannelDialog from './ChannelDialog.jsx'
import { useAuthStore } from './authStore.js'
import { useDeleteChannel } from './chatQueries.js'
import { useChatUiStore } from './chatUiStore.js'

export default function DeleteChannelDialog({ channel }) {
  const { t } = useTranslation()
  const submittingRef = useRef(false)
  const token = useAuthStore((state) => state.token)
  const setActiveModal = useChatUiStore((state) => state.setActiveModal)
  const { mutate: deleteChannel, isPending, isError } = useDeleteChannel()

  const closeDialog = () => {
    if (!submittingRef.current) {
      setActiveModal(null)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!channel.removable || submittingRef.current) {
      return
    }

    submittingRef.current = true
    deleteChannel({ token, channelId: channel.id }, {
      onSettled: () => {
        submittingRef.current = false
      },
    })
  }

  return (
    <ChannelDialog title={t('channels.delete.title')} onCancel={closeDialog}>
      <form onSubmit={handleSubmit}>
        <p>
          <Trans
            i18nKey="channels.delete.confirmation"
            components={{ channelName: <strong>{t('channels.displayName', { name: channel.name })}</strong> }}
          />
        </p>
        {isError && <p role="alert">{t('channels.delete.error')}</p>}
        <div className="channel-dialog-actions">
          <button type="button" onClick={closeDialog} disabled={isPending}>{t('common.cancel')}</button>
          <button type="submit" disabled={isPending}>{t('channels.delete.action')}</button>
        </div>
      </form>
    </ChannelDialog>
  )
}
