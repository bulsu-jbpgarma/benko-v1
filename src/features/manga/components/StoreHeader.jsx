import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Avatar, AvatarFallback } from '../../../components/ui/Avatar.jsx'
import { InputGroup, InputGroupInput } from '../../../components/ui/InputGroup.jsx'
import { useAuth } from '../../auth/context/useAuth.js'
import StoreIcon from './StoreIcon.jsx'

const links = [
  ['#home', 'Home'],
  ['#catalog', 'Products'],
  ['#new-arrivals', 'New Arrivals'],
  ['#about', 'About Us'],
]

const profileClass = 'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md text-sm font-bold hover:text-link'
const profileLinkClass = 'flex min-h-11 w-full items-center rounded-sm px-3 text-left text-sm font-bold hover:bg-field'

function currentSection() {
  return links.find(([href]) => href === window.location.hash)?.[0] ?? '#home'
}

export default function StoreHeader({ query, onQueryChange, onSearch, itemCount, onOpenCart }) {
  const [section, setSection] = useState(currentSection)
  const headerRef = useRef(null)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const displayName = user?.displayName || user?.username || user?.email?.split('@')[0] || 'Account'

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
    function updateSection() {
      setSection(currentSection())
    }

    window.addEventListener('hashchange', updateSection)
    return () => window.removeEventListener('hashchange', updateSection)
  }, [])

  function navigateSection(event, href) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    if (href === '#home' && window.location.pathname !== '/') {
      navigate('/')
      return
    }

    const target = document.getElementById(href.slice(1))
    if (!target) return

    if (window.location.hash !== href) window.history.pushState(null, '', href)
    setSection(href)

    const focusTarget = href === '#home' ? target.querySelector('main h1') : target
    focusTarget?.focus({ preventScroll: true })
    target.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    })
  }

  return (
    <header ref={headerRef} className="sticky top-0 z-30 border-b border-border bg-background">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-background focus:p-3">
        Skip to content
      </a>
      <div className="border-t-2 border-accent bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-8 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-x-8 lg:py-4">
          <Link to="/" aria-label="Benko home" onClick={() => window.scrollTo(0, 0)}
            className="col-span-2 w-fit font-display text-[clamp(2rem,4vw,2.5rem)] leading-none font-extrabold uppercase tracking-[.02em] lg:col-span-1">
            BENKO<span className="text-accent">.</span>
          </Link>
          <form role="search" aria-label="Product search" onSubmit={(event) => {
            onSearch(event)
            setSection(currentSection())
          }}
            className="w-full max-w-2xl min-w-0 justify-self-center">
            <InputGroup>
              <label data-slot="input-group-addon" htmlFor="product-search"
                className="grid shrink-0 cursor-text place-items-center ps-2.5 pe-2 text-muted sm:px-3">
                <span className="sr-only">Search manga titles</span>
                <StoreIcon name="search" className="size-4" />
              </label>
              <InputGroupInput id="product-search" type="search" maxLength={200} value={query}
                onChange={(event) => onQueryChange(event.target.value)} placeholder="Search manga…" />
              <button type="submit" aria-label="Search products" className="my-0.5 me-0.5 inline-flex min-w-8 items-center justify-center gap-1.5 rounded-sm border-s border-border px-1.5
                text-sm font-bold text-muted hover:bg-field hover:text-foreground focus-visible:outline-offset-[-2px] sm:px-3">
                <span className="hidden md:inline">Search</span><StoreIcon name="arrow" className="size-4" />
              </button>
            </InputGroup>
          </form>
          <div className="flex items-center gap-1 sm:gap-3">
            {user ? (
              <details className="relative" onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
              }} onKeyDown={(event) => {
                if (event.key !== 'Escape' || !event.currentTarget.open) return
                event.currentTarget.open = false
                event.currentTarget.querySelector('summary').focus()
              }}>
                <summary className={`${profileClass} cursor-pointer list-none [&::-webkit-details-marker]:hidden`} title={displayName}>
                  <Avatar><AvatarFallback><StoreIcon name="account" className="size-4" /></AvatarFallback></Avatar>
                  <span className="max-w-14 truncate sm:max-w-32">{displayName}</span>
                </summary>
                <div className="absolute end-0 z-10 mt-1 w-36 rounded-sm border border-border bg-surface p-1 shadow-lg">
                  <Link to="/account" className={profileLinkClass}>My Account</Link>
                  <button type="button" className={profileLinkClass} onClick={signOut}>Logout</button>
                </div>
              </details>
            ) : (
              <Link to="/sign-in" aria-label="Sign in" className={profileClass}>
                <Avatar><AvatarFallback><StoreIcon name="account" className="size-4" /></AvatarFallback></Avatar>
              </Link>
            )}
            <button type="button" aria-haspopup={user ? 'dialog' : undefined} aria-label={`Shopping cart: ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
              onClick={onOpenCart} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-sm font-bold hover:text-link">
              <StoreIcon name="bag" /><span className="hidden sm:inline">Cart</span>
              <span className="min-w-5 rounded-sm bg-action px-1 text-center tabular-nums">{itemCount}</span>
            </button>
          </div>
        </div>
      </div>
      <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl flex-wrap gap-x-4 px-4 text-sm font-bold sm:gap-x-8 sm:px-8">
        {links.map(([href, name]) => (
          href === '#home' ? (
            <Link key={href} to="/" aria-current={href === section ? 'location' : undefined} onClick={(event) => navigateSection(event, href)}
              className="inline-flex min-h-11 items-center border-b-2 border-transparent text-muted transition-colors duration-200 hover:text-foreground
                aria-[current=location]:border-accent aria-[current=location]:text-foreground motion-reduce:transition-none">
              {name}
            </Link>
          ) : (
            <a key={href} href={href} aria-current={href === section ? 'location' : undefined} onClick={(event) => navigateSection(event, href)}
              className="inline-flex min-h-11 items-center border-b-2 border-transparent text-muted transition-colors duration-200 hover:text-foreground
                aria-[current=location]:border-accent aria-[current=location]:text-foreground motion-reduce:transition-none">
              {name}
            </a>
          )
        ))}
      </nav>
    </header>
  )
}
