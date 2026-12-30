import { Helmet } from 'react-helmet'
import { Link } from 'react-router'
import InventoryStats from '../components/InventoryStats.jsx'
import useInventoryStats from '../hooks/useInventoryStats.js'
import StoreIcon from '../../manga/components/StoreIcon.jsx'

function InventoryDonut({ stats }) {
  const total = (stats?.inStock ?? 0) + (stats?.lowStock ?? 0) + (stats?.outOfStock ?? 0)
  if (!total) return <p className="grid min-h-40 place-items-center text-sm text-muted">No inventory to visualize.</p>
  const values = [
    ['In stock', stats.inStock, 'text-green-400', '#4ade80'],
    ['Low stock', stats.lowStock, 'text-amber-400', '#fbbf24'],
    ['Out of stock', stats.outOfStock, 'text-accent', '#ff4935'],
  ]
  let offset = 0
  const radius = 38
  const circumference = 2 * Math.PI * radius
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative size-40 shrink-0">
        <svg viewBox="0 0 100 100" className="-rotate-90">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--color-field)" strokeWidth="12" />
          {values.map(([label, value, , stroke]) => {
            const length = (value / total) * circumference
            const circle = <circle key={label} cx="50" cy="50" r={radius} fill="none" stroke={stroke} strokeWidth="12"
              strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-offset} />
            offset += length
            return circle
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center"><strong className="font-display text-3xl">{total}</strong><span className="absolute mt-11 text-[.625rem] text-muted uppercase">units counted</span></div>
      </div>
      <ul className="min-w-44 flex-1 space-y-3">
        {values.map(([label, value, color]) => <li key={label} className="flex items-center justify-between gap-4 text-sm"><span className="flex items-center gap-2"><span className={`size-2 rounded-full ${color.replace('text-', 'bg-')}`} />{label}</span><span className="font-bold tabular-nums">{value} <span className="font-normal text-muted">({Math.round(value / total * 100)}%)</span></span></li>)}
      </ul>
    </div>
  )
}

export default function OverviewPage() {
  const { stats, loading, error, retry } = useInventoryStats()
  return (
    <>
      <Helmet><title>Overview | BENKO Admin</title></Helmet>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-7">
        <div><p className="mb-2 text-xs font-bold tracking-[.18em] text-accent uppercase">Inventory / Overview</p><h1 className="font-display text-4xl leading-none font-bold uppercase sm:text-5xl">Store overview</h1><p className="mt-3 max-w-prose text-muted">A clear view of your physical manga inventory.</p></div>
        <Link to="/admin/products/new" className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-action px-4 text-sm font-bold hover:bg-action-hover"><StoreIcon name="plus" className="size-4" />Add Product</Link>
      </div>
      {error && <div role="alert" className="mb-5 border-s-2 border-accent bg-surface p-4"><p>Inventory statistics could not be loaded. {error}</p><button type="button" onClick={retry} className="mt-2 min-h-11 font-bold text-link underline">Try again</button></div>}
      <InventoryStats stats={stats} loading={loading} />
      {!loading && !error && stats?.total === 0 && <p role="status" className="mt-4 text-sm text-muted">No inventory products are currently available.</p>}
      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(20rem,.7fr)]">
        <section className="rounded-sm border border-border bg-surface p-5 sm:p-6" aria-labelledby="inventory-health">
          <div className="mb-5 flex items-start justify-between gap-3"><div><h2 id="inventory-health" className="font-display text-2xl font-bold uppercase">Inventory health</h2><p className="mt-1 text-sm text-muted">Active and draft products by stock category.</p></div><span className="text-xs text-muted">Live counts</span></div>
          {stats && !error ? <InventoryDonut stats={stats} /> : loading ? <p role="status" className="grid min-h-40 place-items-center text-sm text-muted">Loading visualization…</p> : <p className="grid min-h-40 place-items-center text-sm text-muted">Visualization unavailable.</p>}
        </section>
        <section className="rounded-sm border border-border bg-surface p-5 sm:p-6" aria-labelledby="needs-attention">
          <div className="mb-5"><h2 id="needs-attention" className="font-display text-2xl font-bold uppercase">Needs attention</h2><p className="mt-1 text-sm text-muted">Stock categories requiring review.</p></div>
          <div className="space-y-3">
            <Link to="/admin/products?status=active" className="flex min-h-14 items-center justify-between rounded-sm border border-border px-3 hover:bg-field"><span><strong className="block text-sm text-amber-400">Low stock</strong><span className="text-xs text-muted">Review volumes with 1–5 copies</span></span><strong className="font-display text-2xl tabular-nums">{stats?.lowStock ?? '—'}</strong></Link>
            <Link to="/admin/products?status=active" className="flex min-h-14 items-center justify-between rounded-sm border border-border px-3 hover:bg-field"><span><strong className="block text-sm text-accent">Out of stock</strong><span className="text-xs text-muted">Review volumes with zero copies</span></span><strong className="font-display text-2xl tabular-nums">{stats?.outOfStock ?? '—'}</strong></Link>
          </div>
        </section>
      </div>
      <section className="mt-6 rounded-sm border border-border bg-surface p-5 sm:p-6" aria-labelledby="recent-products">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="recent-products" className="font-display text-2xl font-bold uppercase">Recently added products</h2><p className="mt-1 text-sm text-muted">Recent product rows will appear here when the overview query is connected.</p></div><Link to="/admin/products" className="min-h-11 inline-flex items-center font-bold text-link underline">View all products</Link></div>
        <div className="mt-5 border-t border-border py-8 text-center text-sm text-muted">Recent product details are available in the Products workspace.</div>
      </section>
    </>
  )
}
