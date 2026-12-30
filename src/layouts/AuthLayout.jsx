import { Link } from 'react-router'

export default function AuthLayout({ children }) {
  return (
    <main className="grid min-h-svh bg-background min-[760px]:grid-cols-[3fr_2fr]">
      <section className="relative hidden min-h-svh overflow-hidden border-e border-border bg-background min-[760px]:block" aria-label="Benko branding">
        <div aria-hidden="true" className="absolute inset-[-2rem] bg-surface opacity-80 blur-[24px]" />
        <div aria-hidden="true" className="absolute inset-0 bg-background/70" />
        <div className="relative z-10 flex min-h-svh flex-col justify-center px-[clamp(2rem,8vw,8rem)]">
          <Link to="/" aria-label="Benko home" onClick={() => window.scrollTo(0, 0)}
            className="mb-10 inline-block w-fit font-display text-4xl leading-none font-extrabold uppercase tracking-[.02em]">
            BENKO<span className="text-accent">.</span>
          </Link>
          <h1 className="font-display text-[clamp(3.5rem,7vw,7rem)] leading-[.88] font-extrabold uppercase">
            Your next<br /><span className="text-accent">chapter.</span>
          </h1>
          <p className="mt-5 text-lg text-muted">Discover your next favorite manga.</p>
        </div>
      </section>
      <section className="flex min-h-svh items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[26rem]">
          <Link to="/" aria-label="Benko home" onClick={() => window.scrollTo(0, 0)}
            className="mb-10 inline-block font-display text-3xl leading-none font-extrabold uppercase tracking-[.02em] min-[760px]:hidden">
            BENKO<span className="text-accent">.</span>
          </Link>
          {children}
        </div>
      </section>
    </main>
  )
}
