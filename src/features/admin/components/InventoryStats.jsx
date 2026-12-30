import Skeleton from '../../../components/ui/Skeleton.jsx'
import StoreIcon from '../../manga/components/StoreIcon.jsx'

export const LOW_STOCK_THRESHOLD = 5

const metrics = [
  { key: 'total', label: 'Total products', detail: 'Not archived', icon: 'bag', color: 'text-foreground' },
  { key: 'inStock', label: 'In stock', detail: 'More than 5 copies', icon: 'arrow-up', color: 'text-green-400' },
  { key: 'lowStock', label: 'Low stock', detail: `1–${LOW_STOCK_THRESHOLD} copies`, icon: 'heart', color: 'text-amber-400' },
  { key: 'outOfStock', label: 'Out of stock', detail: '0 copies', icon: 'close', color: 'text-accent' },
]

export default function InventoryStats({ stats = null, loading = false }) {
  return (
    <dl className="grid gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2 xl:grid-cols-4" aria-busy={loading}>
      {metrics.map(({ key, label, detail, icon, color }) => (
        <div key={key} className="min-w-0 bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><dt className="text-xs font-bold tracking-[.12em] text-muted uppercase">{label}</dt><span className={color}><StoreIcon name={icon} className="size-5" /></span></div>
          <dd className={`mt-5 font-display text-5xl leading-none font-bold tabular-nums ${color}`}>
            {loading ? <Skeleton className="h-12 w-20" /> : stats?.[key] ?? '—'}
          </dd>
          <p className="mt-2 text-sm text-muted">{detail}</p>
        </div>
      ))}
    </dl>
  )
}
