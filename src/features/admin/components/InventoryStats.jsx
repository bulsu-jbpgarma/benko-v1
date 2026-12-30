import Skeleton from '../../../components/ui/Skeleton.jsx'

export const LOW_STOCK_THRESHOLD = 5

const metrics = [
  { key: 'total', label: 'Total products', detail: 'Not archived' },
  { key: 'inStock', label: 'In stock', detail: 'More than 5 copies' },
  { key: 'lowStock', label: 'Low stock', detail: `1–${LOW_STOCK_THRESHOLD} copies` },
  { key: 'outOfStock', label: 'Out of stock', detail: '0 copies' },
]

export default function InventoryStats({ stats = null, loading = false }) {
  return (
    <dl className="grid gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2 xl:grid-cols-4" aria-busy={loading}>
      {metrics.map(({ key, label, detail }) => (
        <div key={key} className="min-w-0 border border-border bg-surface p-5 sm:p-6">
          <dt className="text-xs font-bold tracking-[.12em] text-muted uppercase">{label}</dt>
          <dd className="mt-5 font-display text-5xl leading-none font-bold text-foreground tabular-nums">
            {loading ? <Skeleton className="h-12 w-20" /> : stats?.[key] ?? '—'}
          </dd>
          <p className="mt-2 text-sm text-muted">{detail}</p>
        </div>
      ))}
    </dl>
  )
}
