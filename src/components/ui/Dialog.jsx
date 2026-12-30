import { useEffect, useRef } from 'react'

export function Dialog({ open, onOpenChange, title, description, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog ref={ref} aria-labelledby="dialog-title" aria-describedby={description ? 'dialog-description' : undefined}
      onClose={() => onOpenChange(false)}
      className="m-auto w-[min(94vw,54rem)] rounded-sm border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/75">
      <div className="border-b border-border px-5 py-4">
        <h2 id="dialog-title" className="font-display text-2xl font-bold uppercase">{title}</h2>
        {description && <p id="dialog-description" className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {children}
    </dialog>
  )
}
