import { Helmet } from 'react-helmet'
import { Link, useNavigate } from 'react-router'
import AuthLayout from '../../../layouts/AuthLayout.jsx'
import { useAuth } from '../context/useAuth.js'

const buttonClass = 'inline-flex min-h-11 w-full items-center justify-center rounded-sm border px-3 py-2.5 font-bold'

export default function AccountPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  function handleSignOut() {
    signOut()
    navigate('/sign-in', { replace: true })
  }

  return (
    <AuthLayout>
      <Helmet>
        <title>Your account | Benko</title>
        <meta name="description" content="Manage your Benko demo account." />
      </Helmet>
      <section
        className="min-w-0 self-center rounded-lg border border-border bg-linear-145 from-surface to-background p-[clamp(1.25rem,3vw,2.5rem)] shadow-xl/20"
        aria-labelledby="account-title"
      >
        <h2 id="account-title" className="font-display text-[clamp(2.1rem,4vw,2.9rem)] leading-none font-bold tracking-[.04em] uppercase">
          Your <span className="text-accent">account</span>
        </h2>
        <p className="mt-2 mb-5 text-muted">Your next chapter starts here.</p>

        <dl className="grid gap-1.5 text-sm">
          <dt className="text-xs font-bold tracking-widest text-link uppercase">Signed in as</dt>
          <dd className="min-w-0 break-words text-base font-bold">{user.email}</dd>
        </dl>
        <p className="mt-4 text-[.8125rem] text-muted">Preview only. This is a local demo session; checkout isn’t connected yet.</p>

        <div className="mt-5 grid gap-3">
          <Link to="/" className={`${buttonClass} border-transparent bg-action uppercase hover:bg-action-hover`}>
            Browse manga
          </Link>
          <button type="button" onClick={handleSignOut} className={`${buttonClass} border-field-border bg-field hover:bg-border`}>
            Sign out
          </button>
        </div>
      </section>
    </AuthLayout>
  )
}
