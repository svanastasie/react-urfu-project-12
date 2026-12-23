import { hasLength, useForm } from '@mantine/form'
import { useEffect, useRef } from 'react'
import { useAuthStore } from './authStore.js'
import { useSaveChannel } from './chatQueries.js'
import { useChatUiStore } from './chatUiStore.js'

const validateLength = hasLength({ min: 3, max: 20 }, 'Введите от 3 до 20 символов.')

export default function ChannelNameDialog({ channels, channel }) {
  const dialogRef = useRef(null)
  const submittingRef = useRef(false)
  const token = useAuthStore((state) => state.token)
  const setActiveChannelId = useChatUiStore((state) => state.setActiveChannelId)
  const setActiveModal = useChatUiStore((state) => state.setActiveModal)
  const { mutate: saveChannel, isPending, isError } = useSaveChannel()
  const isRename = Boolean(channel)
  const form = useForm({
    initialValues: { name: channel?.name ?? '' },
    validate: {
      name: (value) => {
        const name = value.trim().toLowerCase()
        return validateLength(value)
          ?? (channels.some((other) => other.id !== channel?.id && other.name.trim().toLowerCase() === name)
            ? 'Канал с таким именем уже существует.'
            : null)
      },
    },
  })

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const closeDialog = () => {
    if (!submittingRef.current) {
      setActiveModal(null)
    }
  }

  const handleSubmit = ({ name }) => {
    if (submittingRef.current) {
      return
    }

    submittingRef.current = true
    saveChannel({ token, channelId: channel?.id, name: name.trim() }, {
      onSuccess: (savedChannel) => {
        if (!isRename) {
          setActiveChannelId(savedChannel.id)
        }
        setActiveModal(null)
      },
      onSettled: () => {
        submittingRef.current = false
      },
    })
  }

  return (
    <dialog
      ref={dialogRef}
      className="channel-dialog"
      aria-labelledby="channel-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        closeDialog()
      }}
    >
      <h2 id="channel-dialog-title">{isRename ? 'Переименовать канал' : 'Добавить канал'}</h2>
      <form onSubmit={(event) => form.onSubmit(handleSubmit)(event)}>
        <label htmlFor="channel-name">Название канала</label>
        <input
          id="channel-name"
          name="name"
          type="text"
          readOnly={isPending}
          aria-invalid={Boolean(form.errors.name)}
          aria-describedby={form.errors.name ? 'channel-name-error' : undefined}
          {...form.getInputProps('name', { withError: false })}
        />
        {form.errors.name && <p id="channel-name-error" role="alert">{form.errors.name}</p>}
        {isError && (
          <p role="alert">
            {isRename ? 'Не удалось переименовать канал.' : 'Не удалось создать канал.'}
            {' Попробуйте снова.'}
          </p>
        )}
        <div className="channel-dialog-actions">
          <button type="button" onClick={closeDialog} disabled={isPending}>Отмена</button>
          <button type="submit" disabled={isPending}>
            {isRename ? 'Сохранить' : 'Добавить'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
