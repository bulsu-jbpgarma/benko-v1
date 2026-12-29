import { Helmet } from 'react-helmet'
import { Link } from 'react-router'
import StoreIcon from '../components/StoreIcon.jsx'

export default function NotFoundPage() {
  return (
    <main className="grid min-h-svh place-items-center bg-background px-4 py-10 sm:px-8">
      <Helmet>
        <title>Page not found | Benko</title>
        <meta name="description" content="The page you’re looking for isn’t here. Return to Benko." />
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="flex w-full max-w-lg flex-col items-center text-center">
        <Link to="/" aria-label="Benko home"
          className="font-display text-[clamp(2rem,4vw,2.5rem)] leading-none font-extrabold uppercase tracking-[.02em]">
          BENKO<span className="text-accent">.</span>
        </Link>
        <img src="/not-found.png" alt="Page not found illustration" width="640" height="640"
          className="mt-6 h-auto w-[min(100%,22rem)] object-contain sm:w-[min(100%,26rem)]" />
        <h1 className="mt-4 font-display text-4xl leading-none font-bold uppercase text-accent sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-3 max-w-[36ch] text-sm text-muted">
          Your next chapter is somewhere else. Head back to the storefront and keep browsing.
        </p>
        <Link to="/"
          className="mt-6 inline-flex min-h-11 items-center gap-3 rounded-sm bg-action px-5 font-bold uppercase hover:bg-action-hover">
          Back to home <StoreIcon name="arrow" />
        </Link>
      </div>
    </main>
  )
}
