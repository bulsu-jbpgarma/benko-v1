import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { Avatar, AvatarFallback } from '../components/ui/Avatar.jsx'
import { useAuth } from '../features/auth/context/useAuth.js'
import { localAdminBypass } from '../features/auth/devAdminBypass.js'
import StoreIcon from '../features/manga/components/StoreIcon.jsx'

const navItemClass = 'flex min-h-11 items-center gap-3 rounded-sm px-3 text-sm font-bold hover:bg-field focus-visible:outline-offset-[-2px]'
const navItems = [
  { to: '/admin', label: 'Overview', number: '01', end: true, icon: 'arrow-up' },
  { to: '/admin/products', label: 'Products', number: '02', end: false, icon: 'bag' },
  { to: '/admin/orders', label: 'Orders', end: false, icon: 'arrow' },
]
const futureItems = ['Inventory', 'Customers', 'Settings']

export default function AdminLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const menuButton = useRef(null)
  const sidebar = useRef(null)
  const name = user?.displayName || user?.email?.split('@')[0] || 'Admin'
  const initials = name.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()

  useEffect(() => {
    if (!mobileOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    sidebar.current?.querySelector('a')?.focus()
    const desktop = window.matchMedia('(min-width: 1024px)')
    const closeOnDesktop = (event) => { if (event.matches) setMobileOpen(false) }
    desktop.addEventListener('change', closeOnDesktop)

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMobileOpen(false)
        menuButton.current?.focus()
      }
      if (event.key !== 'Tab') return
      const controls = [...sidebar.current.querySelectorAll('a, button')].filter((item) => item.getClientRects().length)
      if (!controls.length) return
      const first = controls[0]
      const last = controls.at(-1)
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [mobileOpen])

  async function handleLogout() {
    setMobileOpen(false)
    if (await signOut()) navigate('/sign-in', { replace: true })
  }

  const closeMobile = () => setMobileOpen(false)
  const labelClass = collapsed ? 'lg:sr-only' : ''

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      {mobileOpen && <button type="button" aria-label="Close admin menu" onClick={closeMobile}
        className="fixed inset-0 z-40 bg-black/75 lg:hidden" />}
      <aside ref={sidebar} id="admin-sidebar" aria-label="Admin sidebar"
        className={`${mobileOpen ? 'flex' : 'hidden'} fixed inset-y-0 start-0 z-50 w-64 flex-col border-e border-border bg-chrome lg:sticky lg:top-0 lg:flex lg:h-svh lg:shrink-0 ${collapsed ? 'lg:w-[4.75rem]' : 'lg:w-60'}`}>
        <div className={`flex min-h-20 items-center justify-between border-b border-border px-4 ${collapsed ? 'lg:flex-col lg:justify-center lg:px-1' : ''}`}>
          <Link to="/admin" onClick={closeMobile} aria-label="BENKO admin overview"
            className="font-display text-3xl leading-none font-extrabold tracking-[.02em] uppercase">
            <span className={collapsed ? 'lg:sr-only' : ''}>BENKO</span>
            <span className={collapsed ? 'hidden lg:inline' : 'hidden'}>B</span><span className="text-accent">.</span>
          </Link>
          <button type="button" onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-controls="admin-sidebar" aria-expanded={!collapsed}
            className="hidden size-11 place-items-center rounded-sm text-muted hover:bg-field hover:text-foreground lg:grid">
            <StoreIcon name={collapsed ? 'next' : 'previous'} className="size-4" />
          </button>
          <button type="button" onClick={closeMobile} aria-label="Close admin menu"
            className="ms-auto grid size-11 place-items-center rounded-sm text-muted hover:bg-field lg:hidden">
            <StoreIcon name="close" />
          </button>
        </div>

        <nav aria-label="Admin sections" className="flex-1 space-y-1 overflow-y-auto p-3">
          <div className={`px-3 py-3 ${labelClass}`}><p className="font-display text-lg font-bold uppercase">Admin Workspace</p><p className="mt-0.5 text-[.6875rem] tracking-[.18em] text-muted uppercase">Management</p></div>
          {navItems.map(({ to, label, end, icon }) => (
            <NavLink key={to} to={to} end={end} onClick={closeMobile} title={collapsed ? label : undefined}
              className={({ isActive }) => `${navItemClass} ${isActive ? 'bg-field text-foreground' : 'text-muted'} ${collapsed ? 'lg:justify-center lg:px-1' : ''}`}>
              {({ isActive }) => (
                <>
                   <StoreIcon name={icon} className={`size-4 shrink-0 ${isActive ? 'text-accent' : 'text-muted'}`} />
                  <span className={labelClass}>{label}</span>
                </>
              )}
            </NavLink>
          ))}
          <p className={`px-3 pb-2 pt-5 text-[.6875rem] font-bold tracking-[.18em] text-muted uppercase ${labelClass}`}>Coming later</p>
          {futureItems.map((label) => <span key={label} title={`${label} unavailable`} className={`${navItemClass} cursor-not-allowed text-muted/50 ${collapsed ? 'lg:justify-center lg:px-1' : ''}`}>
            <span aria-hidden="true" className="w-6 text-center text-xs">—</span><span className={labelClass}>{label}<span className="ms-2 text-[.625rem] uppercase">Soon</span></span>
          </span>)}
          <div className="my-4 border-t border-border" />
          <Link to="/" onClick={closeMobile} title={collapsed ? 'View storefront' : undefined}
            className={`${navItemClass} text-muted ${collapsed ? 'lg:justify-center lg:px-1' : ''}`}>
            <StoreIcon name="arrow" className="size-5 shrink-0" />
            <span className={labelClass}>View Storefront</span>
          </Link>
        </nav>

        <div className="border-t border-border p-3">
          <Link to="/account" onClick={closeMobile} title={collapsed ? 'Admin profile' : undefined}
            className={`${navItemClass} mb-1 min-w-0 ${collapsed ? 'lg:justify-center lg:px-1' : ''}`}>
            <Avatar><AvatarFallback><span className="text-xs font-bold">{initials || 'A'}</span></AvatarFallback></Avatar>
            <span className={`min-w-0 ${labelClass}`}>
              <span className="block truncate">Admin profile</span>
              <span className="block truncate text-xs font-normal text-muted">{user?.email}</span>
            </span>
          </Link>
          <button type="button" onClick={handleLogout} title={collapsed ? 'Logout' : undefined}
            className={`${navItemClass} w-full text-left text-muted ${collapsed ? 'lg:justify-center lg:px-1' : ''}`}>
            <StoreIcon name="arrow" className="size-5 shrink-0 rotate-180" />
            <span className={labelClass}>Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-16 items-center gap-3 border-b border-border bg-background px-4 sm:px-8">
          <button ref={menuButton} type="button" onClick={() => setMobileOpen(true)} aria-label="Open admin menu"
            aria-controls="admin-sidebar" aria-expanded={mobileOpen}
            className="grid size-11 shrink-0 place-items-center rounded-sm border border-border text-muted hover:text-foreground lg:hidden">
            <StoreIcon name="menu" />
          </button>
          <div className="min-w-0"><p className="font-display text-lg font-bold tracking-[.12em] uppercase">BENKO <span className="text-accent">/</span> Admin</p><p className="truncate text-xs text-muted">{location.pathname === '/admin' ? 'Overview' : location.pathname.split('/').at(-1)}</p></div>
          <span className="ms-auto hidden max-w-48 truncate text-sm text-muted sm:block" title={user?.email}>{user?.email}</span>
        </header>
        {localAdminBypass && (
          <p role="status" className="border-b border-accent bg-surface px-4 py-2 text-sm text-link sm:px-8">
            Local development bypass: admin pages are visible, but Firestore still requires a real admin account.
          </p>
        )}
        <main id="admin-main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
