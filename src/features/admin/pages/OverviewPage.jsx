import { Helmet } from 'react-helmet'
import { Link } from 'react-router'
import InventoryStats from '../components/InventoryStats.jsx'

export default function OverviewPage({ stats = null, loading = false, error = '', onRetry }) {
  return (
    <>
      <Helmet><title>Overview | BENKO Admin</title></Helmet>
      <div className="mb-8 border-b border-border pb-6">
        <p className="mb-2 text-xs font-bold tracking-[.18em] text-accent uppercase">Inventory / Overview</p>
        <h1 className="font-display text-4xl leading-none font-bold uppercase sm:text-5xl">Store overview</h1>
        <p className="mt-3 max-w-prose text-muted">A clear view of your physical manga inventory.</p>
      </div>
      {error && (
        <div role="alert" className="mb-5 border-s-2 border-accent bg-surface p-4">
          <p>Inventory statistics could not be loaded. {error}</p>
          {onRetry && <button type="button" onClick={onRetry} className="mt-2 min-h-11 font-bold text-link underline">Try again</button>}
        </div>
      )}
      <InventoryStats stats={stats} loading={loading} />
      {!stats && !loading && !error && (
        <p role="status" className="mt-4 text-sm text-muted">
          Inventory counts will appear here when Firestore statistics are connected in Phase 5. No sample counts are shown.
        </p>
      )}
      <section className="mt-10 border-t border-border pt-6" aria-labelledby="inventory-next">
        <h2 id="inventory-next" className="font-display text-2xl font-bold uppercase">Manage your shelf</h2>
        <p className="mt-2 max-w-prose text-sm text-muted">Products, editions, prices and availability will be managed from one place.</p>
        <Link to="/admin/products" className="mt-4 inline-flex min-h-11 items-center font-bold text-link underline underline-offset-4">
          Open products
        </Link>
      </section>
    </>
  )
}
