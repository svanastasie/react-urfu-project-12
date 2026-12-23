import { useEffect, useRef } from 'react'

export default function ChannelDialog({ title, onCancel, children }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="channel-dialog"
      aria-labelledby="channel-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
    >
      <h2 id="channel-dialog-title">{title}</h2>
      {children}
    </dialog>
  )
}
