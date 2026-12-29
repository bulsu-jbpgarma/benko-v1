import StoreIcon from './StoreIcon.jsx'

const links = [
  ['#home', 'Home'],
  ['#catalog', 'Products'],
  ['#new-arrivals', 'New Arrivals'],
  ['#about', 'About Us'],
]

export default function StoreHeader({ query, onQueryChange, onSearch, itemCount, onOpenCart }) {
  return (
    <header className="border-b border-border">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-background focus:p-3">
        Skip to content
      </a>
      <div className="border-t-2 border-accent bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-8 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-x-10">
          <a href="#home" className="col-span-2 w-fit font-display text-[clamp(1.65rem,4vw,2.25rem)] leading-none font-extrabold uppercase lg:col-span-1">
            Manga<span className="text-accent">quilla</span>
          </a>
          <form role="search" aria-label="Product search" onSubmit={onSearch}
            className="flex min-w-0 rounded-sm border border-field-border bg-background">
            <label className="sr-only" htmlFor="product-search">Search manga titles</label>
            <input id="product-search" type="search" value={query} onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search manga…" className="min-h-11 min-w-0 flex-1 rounded-sm px-3 placeholder:text-muted" />
            <button type="submit" aria-label="Search products" className="grid min-w-11 place-items-center border-l border-border hover:bg-field">
              <StoreIcon name="search" />
            </button>
          </form>
          <div className="flex items-center gap-2 sm:gap-4">
            <a href="#sign-in" aria-label="Account" className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-sm font-bold hover:text-link">
              <StoreIcon name="account" /><span className="hidden sm:inline">Account</span>
            </a>
            <button type="button" aria-haspopup="dialog" aria-label={`Shopping cart: ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
              onClick={onOpenCart} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-sm font-bold hover:text-link">
              <StoreIcon name="bag" /><span className="hidden sm:inline">Cart</span>
              <span className="min-w-5 rounded-sm bg-action px-1 text-center tabular-nums">{itemCount}</span>
            </button>
          </div>
        </div>
      </div>
      <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl flex-wrap gap-x-4 px-4 text-sm font-bold sm:gap-x-8 sm:px-8">
        {links.map(([href, name]) => (
          <a key={href} href={href} aria-current={href === '#home' ? 'page' : undefined}
            className="inline-flex min-h-11 items-center border-b-2 border-transparent text-muted hover:text-foreground aria-[current=page]:border-accent aria-[current=page]:text-foreground">
            {name}
          </a>
        ))}
      </nav>
    </header>
  )
}
