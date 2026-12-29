import { Link } from 'react-router'
import { useAuth } from '../../auth/context/useAuth.js'
import StoreIcon from './StoreIcon.jsx'

const linkClass = 'inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-foreground'

export default function Footer() {
  const { user } = useAuth()
  const accountPath = user ? '/account' : '/sign-in'

  function backToTop() {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-7 px-4 py-8 sm:grid-cols-[minmax(0,1.5fr)_minmax(10rem,1fr)_minmax(10rem,1fr)] sm:gap-10 sm:px-8">
        <section id="about" aria-labelledby="footer-brand">
          <h2 id="footer-brand" className="font-display text-3xl leading-none font-extrabold uppercase tracking-[.02em]">
            BENKO<span className="text-accent">.</span>
          </h2>
          <p className="mt-2 text-sm font-bold tracking-[.16em] text-accent uppercase">Your next chapter.</p>
          <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-muted">
            A manga bookstore for collectors and first-time fans. Find your next favorite series for your shelf.
          </p>
        </section>

        <nav aria-labelledby="footer-explore">
          <h2 id="footer-explore" className="text-xs font-bold tracking-widest text-link uppercase">Explore</h2>
          <ul className="mt-2">
            <li><a className={linkClass} href="#home">Home</a></li>
            <li><a className={linkClass} href="#catalog">Products</a></li>
            <li><a className={linkClass} href="#new-arrivals">New arrivals</a></li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-support">
          <h2 id="footer-support" className="text-xs font-bold tracking-widest text-link uppercase">Customer support</h2>
          <ul className="mt-2">
            <li><Link className={linkClass} to={accountPath}>{user ? 'My account' : 'Sign in'}</Link></li>
            <li><Link className={linkClass} to="/cart">Shopping cart</Link></li>
            <li><a className={linkClass} href="https://mangadex.org/">MangaDex source</a></li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <p className="text-sm text-muted">© {new Date().getFullYear()} Benko</p>
          <div className="flex items-center gap-4">
            <button type="button" onClick={backToTop} className="inline-flex min-h-9 items-center gap-1.5 text-sm font-bold text-muted hover:text-foreground">
              Back to top <StoreIcon name="arrow-up" className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
