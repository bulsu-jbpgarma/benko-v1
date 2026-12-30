import { Helmet } from 'react-helmet'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth.js'
import StoreHeader from '../../manga/components/StoreHeader.jsx'
import Footer from '../../manga/components/Footer.jsx'

const links = [['/account/profile', 'Profile'], ['/account/addresses', 'Shipping addresses'], ['/account/orders', 'My orders']]

export default function AccountSettingsLayout() {
  const { signOut, itemCount } = useAuth()
  const navigate = useNavigate()
  return <div className="flex min-h-svh flex-col">
    <Helmet><title>My account | Benko</title></Helmet>
    <StoreHeader manga={[]} itemCount={itemCount} onOpenCart={() => navigate('/cart')} onOpenSearch={() => navigate('/', { state: { openSearch: true } })} />
    <main id="main-content" className="store-container flex-1 py-8 sm:py-12">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-semibold">My account</h1><Link to="/" className="text-sm text-link underline">Continue shopping</Link></div>
      <div className="grid min-w-0 gap-7 md:grid-cols-[minmax(11rem,1fr)_minmax(0,3fr)]">
        <nav aria-label="Account settings" className="flex h-fit flex-wrap gap-1 rounded-xl border border-border bg-surface p-2 md:flex-col">
          {links.map(([path, label]) => <NavLink key={path} to={path} end={path === '/account/orders'}
            className={({ isActive }) => `flex min-h-11 items-center rounded-md px-3 text-sm ${isActive ? 'bg-action font-semibold text-foreground' : 'text-muted hover:bg-field hover:text-foreground'}`}>{label}</NavLink>)}
          <span className="flex min-h-11 items-center px-3 text-sm text-muted/60" aria-disabled="true">Wishlist · Coming later</span>
          <span className="flex min-h-11 items-center px-3 text-sm text-muted/60" aria-disabled="true">Security · Coming later</span>
          <button type="button" onClick={async () => { if (await signOut()) navigate('/sign-in', { replace: true }) }}
            className="min-h-11 rounded-md px-3 text-left text-sm text-muted hover:bg-field hover:text-foreground">Sign out</button>
        </nav>
        <div className="min-w-0"><Outlet /></div>
      </div>
    </main>
    <Footer />
  </div>
}
