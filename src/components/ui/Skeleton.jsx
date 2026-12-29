export default function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      className={`rounded-sm bg-foreground/10 motion-safe:animate-pulse ${className}`}
    />
  )
}
