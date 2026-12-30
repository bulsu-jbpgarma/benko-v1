import { useEffect, useId, useRef } from 'react'

export function Dialog({ open, onOpenChange, title, description, children }) {
  const ref = useRef(null)
  const id = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog ref={ref} aria-labelledby={`${id}-title`} aria-describedby={description ? `${id}-description` : undefined}
      onClose={() => onOpenChange(false)}
      className="m-auto w-[min(94vw,54rem)] rounded-sm border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/75">
      <div className="border-b border-border px-5 py-4">
        <h2 id={`${id}-title`} className="font-display text-2xl font-bold uppercase">{title}</h2>
        {description && <p id={`${id}-description`} className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {children}
    </dialog>
  )
}
