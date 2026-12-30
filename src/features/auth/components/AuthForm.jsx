import { useEffect, useRef, useState } from 'react'
import { getIdTokenResult } from 'firebase/auth'
import { Helmet } from 'react-helmet'
import { Link, useLocation, useNavigate } from 'react-router'
import AuthLayout from '../../../layouts/AuthLayout.jsx'
import { useAuth } from '../context/useAuth.js'

const labelClass = 'text-sm font-semibold leading-none'
const inputClass = 'min-h-11 w-full rounded-md border border-field-border bg-field px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-muted focus:border-link focus:ring-2 focus:ring-link/30 aria-[invalid=true]:border-accent'
const buttonClass = 'inline-flex min-h-11 w-full items-center justify-center rounded-md border px-3 py-2.5 text-sm font-bold transition-colors focus-visible:ring-2 focus-visible:ring-link/40'

function PasswordIcon({ hidden }) {
  return (
    <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {hidden ? <><path d="m3 3 18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 4.2A10.8 10.8 0 0 1 12 4c5 0 8.4 4 9.5 6a17 17 0 0 1-3.1 3.7M6.2 6.2C4.5 7.4 3.3 9 2.5 10c1.1 2 4.5 6 9.5 6 1 0 1.9-.2 2.7-.5" /></>
        : <><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" /><circle cx="12" cy="12" r="2.5" /></>}
    </svg>
  )
}

function GoogleMark() {
  return (
    <svg className="shrink-0" aria-hidden="true" viewBox="0 0 48 48" width="20" height="20">
      <path fill="#4285f4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.2h6.7c3.9-3.6 6-8.9 6-15.1Z" />
      <path fill="#34a853" d="M24 44c5.5 0 10.2-1.8 13.6-4.9l-6.7-5.2a12.3 12.3 0 0 1-18.3-6.4H5.7v5.4A20 20 0 0 0 24 44Z" />
      <path fill="#fbbc05" d="M12.6 27.5a12 12 0 0 1 0-7V15H5.7a20 20 0 0 0 0 18l6.9-5.5Z" />
      <path fill="#ea4335" d="M24 12a11 11 0 0 1 7.7 3l5.8-5.7A19 19 0 0 0 24 4 20 20 0 0 0 5.7 15l6.9 5.5A12 12 0 0 1 24 12Z" />
    </svg>
  )
}

function authErrorMessage(error) {
  switch (error?.code) {
    case 'auth/invalid-email': return 'Enter a valid email address.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found': return 'Incorrect email or password.'
    case 'auth/email-already-in-use': return 'An account with this email already exists.'
    case 'auth/weak-password': return 'Use a stronger password (at least 6 characters).'
    case 'auth/operation-not-allowed': return 'This sign-in method is not enabled yet.'
    case 'auth/unauthorized-domain': return 'This website is not authorized for Google sign-in.'
    case 'auth/popup-blocked': return 'Allow pop-ups to sign in with Google.'
    case 'auth/too-many-requests': return 'Too many attempts. Please try again later.'
    case 'auth/network-request-failed': return 'Check your connection and try again.'
    default: return 'Could not sign in. Please try again.'
  }
}

export default function AuthForm({ signingUp }) {
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({ email: '', password: '' })
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const titleRef = useRef(null)
  const { signIn, signUp, signInWithGoogle } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const submitted = useRef(false)

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
  }, [])

  async function finishSignIn(firebaseUser) {
    let destination = location.state?.from
    if (!destination) {
      try {
        const token = await getIdTokenResult(firebaseUser)
        destination = token.claims.admin === true ? '/admin' : '/'
      } catch {
        destination = '/'
      }
    }
    submitted.current = true
    navigate(destination, {
      replace: true,
      state: { browsing: location.state?.browsing },
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitted.current || submitting) return
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') || '').trim()
    const password = String(data.get('password') || '')
    const nextErrors = {
      email: '',
      password: signingUp && password.length < 8 ? 'Use at least 8 characters.' : '',
    }

    setErrors(nextErrors)
    setMessage('')
    if (nextErrors.email || nextErrors.password) {
      return
    }

    setSubmitting(true)
    try {
      const firebaseUser = signingUp
        ? await signUp(email, password, location.state?.intent)
        : await signIn(email, password, Boolean(data.get('remember')), location.state?.intent)
      await finishSignIn(firebaseUser)
    } catch (error) {
      setMessage(authErrorMessage(error))
      setSubmitting(false)
    }
  }

  async function handleGoogleSignIn() {
    if (submitted.current || submitting) return
    setSubmitting(true)
    setMessage('')
    try {
      const firebaseUser = await signInWithGoogle(Boolean(document.querySelector('#remember')?.checked), location.state?.intent)
      await finishSignIn(firebaseUser)
    } catch (error) {
      if (error?.code !== 'auth/popup-closed-by-user' && error?.code !== 'auth/cancelled-popup-request') {
        setMessage(authErrorMessage(error))
      }
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <Helmet>
        <title>{signingUp ? 'Create an account' : 'Sign in'} | Benko</title>
        <meta name="description" content={signingUp ? 'Create a Benko account to shop physical manga volumes.' : 'Sign in to your Benko account.'} />
      </Helmet>
      <section
        className="min-w-0 self-center rounded-lg border border-border bg-linear-145 from-surface to-background p-[clamp(1.25rem,3vw,2.5rem)] shadow-xl/20"
        aria-labelledby="auth-title"
      >
        <h2
        className="font-display text-[clamp(2.1rem,4vw,2.9rem)] leading-none font-bold tracking-[.04em] uppercase"
        id="auth-title"
        ref={titleRef}
        tabIndex={-1}
      >
        {signingUp ? <>Create an <span className="text-accent">account</span></> : <>Sign <span className="text-accent">in</span></>}
      </h2>
      <p className="mt-2 mb-5 text-muted">
        {signingUp ? 'Start your next manga adventure.' : 'Welcome back, manga reader.'}
      </p>
      {location.state?.intent?.type === 'add-to-cart' && (
        <p className="mb-4 text-link">Please sign in to add items to your cart.</p>
      )}

      <form className="grid gap-3" onSubmit={handleSubmit} method="post" aria-describedby="auth-preview">
        <div className="grid gap-1.5">
          <label className={labelClass} htmlFor="email">Email address</label>
          <input className={inputClass} id="email" name="email" type="email" autoComplete="username"
            placeholder="you@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} required />
          {errors.email && <p id="email-error" className="text-sm text-link" role="alert">{errors.email}</p>}
        </div>

        <div className="grid gap-1.5">
          <label className={labelClass} htmlFor="password">Password</label>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center">
            <input
              className={`${inputClass} col-span-full row-start-1 pe-[4.5rem]`}
              id="password"
              name="password"
              type={passwordVisible ? 'text' : 'password'}
              autoComplete={signingUp ? 'new-password' : 'current-password'}
              autoCapitalize="none"
              spellCheck={false}
              placeholder={signingUp ? undefined : 'Enter your password'}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={[signingUp ? 'password-hint' : '', errors.password ? 'password-error' : ''].filter(Boolean).join(' ') || undefined}
              minLength={signingUp ? 8 : undefined}
              required
            />
            <button
              type="button"
              className="col-start-2 row-start-1 z-10 me-1 grid min-h-11 min-w-11 place-items-center rounded-md text-muted hover:bg-background/40 hover:text-foreground"
              aria-label={`${passwordVisible ? 'Hide' : 'Show'} password`}
              aria-controls="password"
              onClick={() => setPasswordVisible(!passwordVisible)}
            >
              <PasswordIcon hidden={!passwordVisible} />
            </button>
          </div>
          {signingUp && <p id="password-hint" className="text-[.8125rem] text-muted">Use at least 8 characters.</p>}
          {errors.password && <p id="password-error" className="text-sm text-link" role="alert">{errors.password}</p>}
        </div>

        {!signingUp && (
          <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2 text-muted">
            <input className="accent-action" id="remember" name="remember" type="checkbox" defaultChecked />
            Remember me
          </label>
        )}

        <button className={`${buttonClass} border-transparent bg-action uppercase hover:bg-action-hover disabled:opacity-60`} type="submit" disabled={submitting}>
          {submitting ? 'Please wait…' : signingUp ? 'Create account' : 'Log in'}
        </button>
      </form>

      <div role="separator" className="my-4 flex items-center gap-3 text-xs font-semibold tracking-wider text-muted uppercase before:flex-1 before:border-t before:border-border after:flex-1 after:border-t after:border-border">or</div>

      <button
        className={`${buttonClass} gap-2.5 border-field-border bg-transparent hover:bg-field disabled:opacity-60`}
        type="button"
        onClick={handleGoogleSignIn}
        disabled={submitting}
      >
        <GoogleMark />
        Continue with Google
      </button>

      <p className="mt-3 text-center text-sm text-muted">
        {signingUp ? 'Already have an account?' : 'New here?'}{' '}
        <Link replace state={location.state} className="inline-flex min-h-11 items-center text-link underline underline-offset-2" to={signingUp ? '/sign-in' : '/sign-up'}>
          {signingUp ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
      <div className="border-t border-border pt-3 text-center text-[.8125rem] text-muted">
        <p id="auth-preview">Sign in securely with Firebase Authentication.</p>
        <p className="mt-2 text-link empty:mt-0" role="status">{message}</p>
      </div>
      </section>
    </AuthLayout>
  )
}
