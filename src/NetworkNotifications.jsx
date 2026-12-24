import { useNetwork } from '@mantine/hooks'
import { notifications } from '@mantine/notifications'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppState } from './appState.js'

export default function NetworkNotifications() {
  const { online } = useNetwork()
  const { t } = useTranslation()
  const { notificationStore } = useAppState()

  useEffect(() => {
    if (online) {
      return
    }

    const id = 'network-offline'
    notifications.show({
      id,
      color: 'red',
      message: t('notifications.offline'),
      autoClose: false,
      allowClose: false,
    }, notificationStore)

    return () => {
      notifications.hide(id, notificationStore)
    }
  }, [notificationStore, online, t])

  return null
}
