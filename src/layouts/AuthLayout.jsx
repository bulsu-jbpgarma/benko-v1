export default function AuthLayout({ children }) {
  return (
    <main
      className="grid min-h-svh grid-cols-[minmax(0,26rem)] content-center justify-center gap-7
        bg-[radial-gradient(ellipse_at_20%_62%,#30130e,transparent_68%)] p-[clamp(1.25rem,5vw,5rem)]
        min-[760px]:grid-cols-[minmax(0,31rem)_minmax(20rem,25rem)] min-[760px]:gap-[clamp(2rem,8vw,8rem)]"
    >
      <header className="max-w-[34rem] self-center">
        <a href="#home" className="mb-[clamp(1rem,4vw,3.25rem)] inline-block font-display text-[1.65rem] leading-none font-extrabold uppercase">
          Manga<span className="text-accent">quilla</span>
        </a>
        <h1 className="font-display text-[clamp(2.75rem,7vw,6.5rem)] leading-none font-extrabold uppercase">
          Manga?<br /><span className="text-accent">We got you.</span>
        </h1>
        <p className="mt-3 max-w-[37ch] text-muted">
          Step into the world of manga, where every page tells a story.
          From action-packed adventures to heartwarming romances,
          find your next favorite series and start reading.
        </p>
      </header>
      {children}
    </main>
  )
}
