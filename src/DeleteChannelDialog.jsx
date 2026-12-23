import { useRef } from 'react'
import ChannelDialog from './ChannelDialog.jsx'
import { useAuthStore } from './authStore.js'
import { useDeleteChannel } from './chatQueries.js'
import { useChatUiStore } from './chatUiStore.js'

export default function DeleteChannelDialog({ channel }) {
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
    <ChannelDialog title="Удалить канал?" onCancel={closeDialog}>
      <form onSubmit={handleSubmit}>
        <p>Канал <strong># {channel.name}</strong> и все его сообщения будут удалены.</p>
        {isError && <p role="alert">Не удалось удалить канал. Попробуйте снова.</p>}
        <div className="channel-dialog-actions">
          <button type="button" onClick={closeDialog} disabled={isPending}>Отмена</button>
          <button type="submit" disabled={isPending}>Удалить</button>
        </div>
      </form>
    </ChannelDialog>
  )
}
