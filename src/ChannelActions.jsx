import { useTranslation } from 'react-i18next'

export default function ChannelActions({ name, onRename, onDelete }) {
  const { t } = useTranslation()
  const closeMenu = (details) => {
    details.open = false
    details.querySelector('summary').focus()
  }

  const selectAction = (event, action) => {
    closeMenu(event.currentTarget.closest('details'))
    action()
  }

  return (
    <details
      className="channel-actions"
      name="channel-actions"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          event.currentTarget.open = false
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && event.currentTarget.open) {
          closeMenu(event.currentTarget)
        }
      }}
    >
      <summary aria-label={t('channels.actionsLabel', { name })}>⋯</summary>
      <div className="channel-actions-menu">
        <button type="button" onClick={(event) => selectAction(event, onRename)}>
          {t('channels.rename.action')}
        </button>
        <button type="button" onClick={(event) => selectAction(event, onDelete)}>
          {t('channels.delete.action')}
        </button>
      </div>
    </details>
  )
}
