import { useEffect, useState } from 'react'
import StoreIcon from './StoreIcon.jsx'

const sessionKey = 'benko-project-announcement-dismissed'

export default function AnnouncementBanner() {
  const [visible, setVisible] = useState(() => {
    try { return !sessionStorage.getItem(sessionKey) } catch { return true }
  })
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (!visible) return undefined
    const timer = window.setTimeout(() => setDismissed(true), 5000)
    return () => window.clearTimeout(timer)
  }, [visible])

  useEffect(() => {
    if (!dismissed) return undefined
    try { sessionStorage.setItem(sessionKey, 'true') } catch { /* Storage may be unavailable. */ }
    const timer = window.setTimeout(() => setVisible(false), 300)
    return () => window.clearTimeout(timer)
  }, [dismissed])

  if (!visible) return null
  return (
    <aside aria-label="Project disclaimer" className={`grid overflow-hidden bg-chrome text-muted transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${dismissed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'}`}>
      <div className="min-h-0">
        <div className="store-container relative flex min-h-9 items-center justify-center gap-2 px-10 py-1.5 text-center text-xs leading-snug">
          <StoreIcon name="info" className="size-3.5 shrink-0" />
          <span>Benko is a personal side project. Products are for demonstration only and are not available for actual purchase.</span>
          <button type="button" aria-label="Dismiss project disclaimer" onClick={() => setDismissed(true)}
            className="absolute end-2 inline-flex size-7 items-center justify-center rounded-md hover:bg-field hover:text-foreground">
            <StoreIcon name="close" className="size-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}
