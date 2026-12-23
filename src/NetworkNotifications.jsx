import { useNetwork } from '@mantine/hooks'
import { notifications } from '@mantine/notifications'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

export default function NetworkNotifications() {
  const { online } = useNetwork()
  const { t } = useTranslation()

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
    })

    return () => {
      notifications.hide(id)
    }
  }, [online, t])

  return null
}
