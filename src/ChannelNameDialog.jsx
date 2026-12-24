import { hasLength, useForm } from '@mantine/form'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import ChannelDialog from './ChannelDialog.jsx'
import { useAuthStore } from './authStore.js'
import { useSaveChannel } from './chatQueries.js'
import { useChatUiStore } from './chatUiStore.js'
import { filterProfanity } from './filterProfanity.js'

const validateLength = hasLength({ min: 3, max: 20 }, 'channels.errors.nameLength')

export default function ChannelNameDialog({ channels, channel }) {
  const { t } = useTranslation()
  const submittingRef = useRef(false)
  const token = useAuthStore((state) => state.token)
  const setActiveChannelId = useChatUiStore((state) => state.setActiveChannelId)
  const setActiveModal = useChatUiStore((state) => state.setActiveModal)
  const { mutate: saveChannel, isPending, isError } = useSaveChannel()
  const isRename = Boolean(channel)
  const action = isRename ? 'rename' : 'create'
  const getSubmittedName = (value) => {
    const name = value.trim()
    return isRename ? name : filterProfanity(name)
  }
  const form = useForm({
    initialValues: { name: channel?.name ?? '' },
    transformValues: ({ name }) => ({ name: getSubmittedName(name) }),
    validate: {
      name: (value) => {
        const name = getSubmittedName(value)
        return validateLength(name)
          ?? (channels.some((other) => other.id !== channel?.id && other.name.trim().toLowerCase() === name.toLowerCase())
            ? 'channels.errors.duplicateName'
            : null)
      },
    },
  })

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
    saveChannel({ token, channelId: channel?.id, name }, {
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
    <ChannelDialog title={t(`channels.${action}.title`)} onCancel={closeDialog}>
      <form onSubmit={(event) => form.onSubmit(handleSubmit)(event)}>
        <label htmlFor="channel-name">{t('channels.nameLabel')}</label>
        <input
          id="channel-name"
          name="name"
          type="text"
          readOnly={isPending}
          aria-invalid={Boolean(form.errors.name)}
          aria-describedby={form.errors.name ? 'channel-name-error' : undefined}
          {...form.getInputProps('name', { withError: false })}
        />
        {form.errors.name && <p id="channel-name-error" role="alert">{t(form.errors.name)}</p>}
        {isError && <p role="alert">{t(`channels.${action}.error`)}</p>}
        <div className="channel-dialog-actions">
          <button type="button" onClick={closeDialog} disabled={isPending}>{t('common.cancel')}</button>
          <button type="submit" disabled={isPending}>
            {t(`channels.${action}.submit`)}
          </button>
        </div>
      </form>
    </ChannelDialog>
  )
}
