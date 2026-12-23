export default function ChannelActions({ name, onRename, onDelete }) {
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
      <summary aria-label={`Управление каналом ${name}`}>⋯</summary>
      <div className="channel-actions-menu">
        <button type="button" onClick={(event) => selectAction(event, onRename)}>
          Переименовать
        </button>
        <button type="button" onClick={(event) => selectAction(event, onDelete)}>
          Удалить
        </button>
      </div>
    </details>
  )
}
