import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Avatar, AvatarFallback } from '../../../components/ui/Avatar.jsx'
import { useAuth } from '../../auth/context/useAuth.js'
import ProductCover from './ProductCover.jsx'
import StoreIcon from './StoreIcon.jsx'
import AnnouncementBanner from './AnnouncementBanner.jsx'
import useStoreCatalog from '../hooks/useStoreCatalog.js'

const links = [
  ['#home', 'Home'],
  ['#new-arrivals', 'New Arrivals'],
  ['#catalog', 'Products'],
  ['#about', 'About Us'],
]

const profileClass = 'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md text-sm font-bold hover:text-link'
const profileLinkClass = 'flex min-h-11 w-full items-center rounded-sm px-3 text-left text-sm font-bold hover:bg-field'

function initials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return (parts.length > 1 ? `${parts[0][0]}${parts.at(-1)[0]}` : parts[0]?.slice(0, 2) || 'B').toUpperCase()
}

function currentSection() {
  return links.find(([href]) => href === window.location.hash)?.[0] ?? '#home'
}

function SearchModal({ open, query, onQueryChange, manga, loading, error, onClose, onSelect }) {
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const previousFocus = useRef(null)
  const closeTimer = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [mounted, setMounted] = useState(open)
  const [closing, setClosing] = useState(false)
  const results = useMemo(() => loading || error ? [] : manga.slice(0, 10), [manga, loading, error])

  useEffect(() => {
    if (open) {
      window.clearTimeout(closeTimer.current)
      if (!mounted) previousFocus.current = document.activeElement
      document.body.style.overflow = 'hidden'
      const frame = window.requestAnimationFrame(() => {
        setMounted(true)
        setClosing(false)
        inputRef.current?.focus()
      })
      return () => window.cancelAnimationFrame(frame)
    }
    if (!mounted) return
    document.body.style.removeProperty('overflow')
    const frame = window.requestAnimationFrame(() => setClosing(true))
    closeTimer.current = window.setTimeout(() => {
      setMounted(false)
      setClosing(false)
    }, 220)
    return () => { window.cancelAnimationFrame(frame); window.clearTimeout(closeTimer.current) }
  }, [open, mounted])

  useEffect(() => () => {
    window.clearTimeout(closeTimer.current)
    document.body.style.removeProperty('overflow')
  }, [])

  useEffect(() => {
    if (!mounted) previousFocus.current?.focus?.()
  }, [mounted])

  useEffect(() => {
    if (!open) return
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'ArrowDown' && results.length) {
        event.preventDefault()
        setActiveIndex((index) => (index + 1) % results.length)
      } else if (event.key === 'ArrowUp' && results.length) {
        event.preventDefault()
        setActiveIndex((index) => (index - 1 + results.length) % results.length)
      } else if (event.key === 'Enter' && results[activeIndex]) {
        event.preventDefault()
        onSelect(results[activeIndex])
      } else if (event.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll('input, button, [href]')
        if (!focusable?.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [activeIndex, onClose, onSelect, open, results])

  if (!mounted) return null

  return (
    <div className={`fixed inset-0 z-50 bg-background/75 px-4 pt-20 backdrop-blur-sm transition-opacity duration-200 ease-out motion-reduce:transition-none ${closing ? 'opacity-0' : 'opacity-100'}`} onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="search-heading"
        className={`mx-auto w-full max-w-[40rem] overflow-hidden rounded-lg border border-border bg-surface shadow-2xl transition-[opacity,transform] duration-[220ms] ease-out motion-reduce:transition-none ${closing ? 'translate-y-[-12px] scale-[.97] opacity-0' : 'translate-y-0 scale-100 opacity-100'}`}>
        <div className="flex items-center gap-3 border-b border-border px-4">
          <StoreIcon name="search" className="size-5 shrink-0 text-muted" />
          <label htmlFor="modal-product-search" className="sr-only">Search manga titles</label>
          <input ref={inputRef} id="modal-product-search" type="search" value={query} maxLength={200}
            onChange={(event) => { setActiveIndex(0); onQueryChange(event.target.value) }} placeholder="Search manga…"
            className="min-h-14 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted" />
           <button type="button" aria-label="Close search" onClick={onClose}
            className="grid size-11 shrink-0 place-items-center rounded-sm text-muted hover:bg-field hover:text-foreground">
            <StoreIcon name="close" />
          </button>
        </div>
        <div className="search-results-scroll max-h-[min(60vh,32rem)] overflow-y-auto p-2">
          <h2 id="search-heading" className="sr-only">Search results</h2>
           {loading ? <p className="p-8 text-center text-muted" role="status">Searching products…</p>
             : error ? <p className="p-8 text-center text-muted" role="alert">{error}</p>
             : results.length ? (
            <ul role="listbox" aria-label="Manga search results">
              {results.map((item, index) => (
                <li key={item.id}>
                  <button type="button" role="option" aria-selected={index === activeIndex}
                    onMouseEnter={() => setActiveIndex(index)} onClick={() => onSelect(item)}
                    className="flex min-h-20 w-full items-center gap-3 rounded-sm p-2 text-left hover:bg-field aria-selected:bg-field">
                    <ProductCover manga={item} size={80} className="w-10 shrink-0" />
                    <span className="min-w-0">
                      <strong className="block truncate">{item.title}</strong>
                      <span className="block truncate text-sm text-muted">{item.authors?.join(', ') || 'Unknown author'}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="p-8 text-center text-muted" role="status">No manga match “{query}”.</p>}
        </div>
      </section>
    </div>
  )
}

export default function StoreHeader({ itemCount, onOpenCart, onOpenSearch, openSearch = false, manga = [] }) {
  const [section, setSection] = useState(currentSection)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(openSearch)
  const [query, setQuery] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  useEffect(() => {
    const timer = window.setTimeout(() => setSearchTerm(query.trim()), 250)
    return () => window.clearTimeout(timer)
  }, [query])
  const catalogSearch = useStoreCatalog(searchTerm, '', 1, Boolean(searchOpen && searchTerm))
  const searchLoading = Boolean(query.trim()) && (searchTerm !== query.trim() || catalogSearch.loading)
  const headerRef = useRef(null)
  const searchButtonRef = useRef(null)
  const { user, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const displayName = user?.displayName || user?.username || user?.email?.split('@')[0] || 'Account'
  const displayInitials = initials(displayName)

  useEffect(() => {
    const header = headerRef.current
    const storefront = header.parentElement
    function updateHeaderHeight() {
      storefront.style.setProperty('--store-header-height', `${header.offsetHeight}px`)
    }
    updateHeaderHeight()
    const observer = new ResizeObserver(updateHeaderHeight)
    observer.observe(header)
    return () => {
      observer.disconnect()
      storefront.style.removeProperty('--store-header-height')
    }
  }, [])

  useEffect(() => {
    function updateSection() { setSection(currentSection()) }
    window.addEventListener('hashchange', updateSection)
    return () => window.removeEventListener('hashchange', updateSection)
  }, [])

  useEffect(() => {
    function openWithShortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (onOpenSearch) onOpenSearch()
        else setSearchOpen(true)
      }
    }
    document.addEventListener('keydown', openWithShortcut)
    return () => document.removeEventListener('keydown', openWithShortcut)
  }, [onOpenSearch])

  function navigateSection(event, href) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setMenuOpen(false)
    if (window.location.pathname !== '/') {
      navigate(href === '#home' ? '/' : `/${href}`)
      return
    }
    const target = document.getElementById(href.slice(1))
    if (!target) return
    if (window.location.hash !== href) window.history.pushState(null, '', href)
    setSection(href)
    const focusTarget = href === '#home' ? target.querySelector('main h1') : target
    focusTarget?.focus({ preventScroll: true })
    target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
  }

  function selectSearchResult(item) {
    setSearchOpen(false)
    setQuery('')
    navigate(`/products/${item.id}`)
  }

  return (
    <>
    <AnnouncementBanner />
    <header ref={headerRef} className="sticky top-0 z-30 h-16 bg-chrome/95 backdrop-blur-sm">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-background focus:p-3">Skip to content</a>
      <div className="store-container flex h-full items-center gap-6">
        <Link to="/" aria-label="Benko home" onClick={() => window.scrollTo(0, 0)}
          className="shrink-0 font-display text-3xl leading-none font-extrabold uppercase tracking-[.02em]">
          BENKO<span className="text-accent">.</span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-5 text-sm font-bold lg:flex">
          {links.map(([href, name]) => href === '#home' ? (
            <Link key={href} to="/" aria-current={href === section ? 'location' : undefined} onClick={(event) => navigateSection(event, href)}
              className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-foreground aria-[current=location]:text-foreground motion-reduce:transition-none">{name}</Link>
          ) : (
            <a key={href} href={href} aria-current={href === section ? 'location' : undefined} onClick={(event) => navigateSection(event, href)}
              className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-foreground aria-[current=location]:text-foreground motion-reduce:transition-none">{name}</a>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-1 sm:gap-2">
          <button ref={searchButtonRef} type="button" aria-label="Search products" onClick={() => onOpenSearch ? onOpenSearch() : setSearchOpen(true)}
             className="motion-press inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-muted transition-colors hover:text-foreground"><StoreIcon name="search" /></button>
          {loading ? (
            <span aria-label="Loading account" aria-busy="true" className="grid size-11 place-items-center rounded-md text-muted">
              <Avatar><AvatarFallback><span aria-hidden="true" className="text-xs font-bold">…</span></AvatarFallback></Avatar>
            </span>
          ) : user ? (
            <details className="relative" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false }}>
              <summary className={`${profileClass} cursor-pointer list-none [&::-webkit-details-marker]:hidden`} title={displayName}>
                  <Avatar><AvatarFallback><span aria-hidden="true" className="text-xs font-bold">{displayInitials}</span></AvatarFallback></Avatar>
                  <span className="hidden max-w-24 truncate sm:inline lg:max-w-36" title={displayName}>{displayName}</span>
              </summary>
               <div className="absolute end-0 z-10 mt-1 w-48 rounded-sm border border-border bg-surface p-1 shadow-lg">
                  <Link to="/account/profile" className={profileLinkClass}>My account</Link>
                  <Link to="/account/addresses" className={profileLinkClass}>Shipping addresses</Link>
                  <Link to="/account/orders" className={profileLinkClass}>My orders</Link>
                 {user.role === 'admin' && <Link to="/admin" className={profileLinkClass}>Admin dashboard</Link>}
                 <button type="button" className={profileLinkClass} onClick={signOut}>Logout</button>
              </div>
            </details>
           ) : <Link to="/sign-in" aria-label="Sign in" className={`${profileClass} px-2 text-foreground transition-colors hover:text-link`}>
             <Avatar><AvatarFallback><StoreIcon name="account" className="size-4" /></AvatarFallback></Avatar>
             <span className="max-w-16 truncate sm:max-w-24">Sign In</span>
           </Link>}
           <button type="button" aria-label={`Shopping cart: ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`} onClick={onOpenCart}
            className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-muted hover:bg-field hover:text-foreground"><StoreIcon name="bag" />
            <span className="absolute end-0 top-1 min-w-4 rounded-full bg-action px-1 text-center text-[10px] leading-4 text-foreground tabular-nums">{itemCount}</span>
          </button>
          <button type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-muted hover:bg-field hover:text-foreground lg:hidden"><StoreIcon name={menuOpen ? 'close' : 'menu'} /></button>
        </div>
      </div>
      {menuOpen && <nav aria-label="Mobile navigation" className="absolute inset-x-0 top-16 border-b border-border bg-background px-4 py-2 shadow-lg lg:hidden">
        {links.map(([href, name]) => href === '#home' ? (
          <Link key={href} to="/" onClick={(event) => navigateSection(event, href)} className="flex min-h-11 items-center border-b border-border text-sm font-bold text-muted last:border-0 hover:text-foreground">{name}</Link>
        ) : <a key={href} href={href} onClick={(event) => navigateSection(event, href)} className="flex min-h-11 items-center border-b border-border text-sm font-bold text-muted last:border-0 hover:text-foreground">{name}</a>)}
      </nav>}
      <SearchModal open={searchOpen} query={query} onQueryChange={setQuery}
        manga={query.trim() ? catalogSearch.items : manga} loading={searchLoading}
        error={query.trim() ? catalogSearch.error : ''}
        onClose={() => { setSearchOpen(false); searchButtonRef.current?.focus() }} onSelect={selectSearchResult} />
    </header>
    </>
  )
}
