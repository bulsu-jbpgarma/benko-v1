export function Alert({ children, className = '' }) {
  return <div role="alert" className={`rounded-md border border-border bg-field px-4 py-3 text-sm text-muted ${className}`}>{children}</div>
}
