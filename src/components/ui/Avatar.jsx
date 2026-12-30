export function Avatar({ children, className = '' }) {
  return (
    <span data-slot="avatar" aria-hidden="true" className={`relative flex size-9 shrink-0 overflow-hidden rounded-full border border-field-border ${className}`}>
      {children}
    </span>
  )
}

export function AvatarFallback({ children }) {
  return (
    <span data-slot="avatar-fallback" className="grid size-full place-items-center rounded-full bg-field text-muted
      transition-colors group-hover:bg-action-hover group-hover:text-foreground group-focus-visible:text-foreground motion-reduce:transition-none">
      {children}
    </span>
  )
}
