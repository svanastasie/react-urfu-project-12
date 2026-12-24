import { Menu } from '@mantine/core'
import { useTranslation } from 'react-i18next'

export default function ChannelActions({ onRename, onDelete }) {
  const { t } = useTranslation()

  return (
    <Menu position="bottom-end">
      <Menu.Target>
        <button type="button" aria-label={t('channels.actionsLabel')}>⋯</button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item onClick={onRename}>{t('channels.rename.action')}</Menu.Item>
        <Menu.Item onClick={onDelete}>{t('channels.delete.action')}</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  )
}
