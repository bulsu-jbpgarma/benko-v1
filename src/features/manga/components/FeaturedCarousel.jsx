import { useEffect, useState } from 'react'
import Skeleton from '../../../components/ui/Skeleton.jsx'
import ProductCover, { CoverBackdrop } from './ProductCover.jsx'
import StoreIcon from './StoreIcon.jsx'

const motionPreference = '(prefers-reduced-motion: reduce)'
const rotationDelay = 6000

export default function FeaturedCarousel({ products, loading, onShop, titleRef }) {
  const [active, setActive] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(motionPreference).matches)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const slideCount = products.length
  const product = products[active]
  const playing = !reducedMotion && !hovered && !focused && slideCount > 1

  useEffect(() => {
    const preference = window.matchMedia(motionPreference)
    const updateMotionPreference = (event) => setReducedMotion(event.matches)

    preference.addEventListener('change', updateMotionPreference)
    return () => preference.removeEventListener('change', updateMotionPreference)
  }, [])

  useEffect(() => {
    if (!playing) return

    const timer = window.setTimeout(() => setActive((active + 1) % slideCount), rotationDelay)
    return () => window.clearTimeout(timer)
  }, [active, playing, slideCount])

  function move(step) {
    setActive((index) => (index + step + slideCount) % slideCount)
  }

  return (
    <section
      aria-label="Featured manga"
      aria-roledescription="carousel"
      className="relative isolate overflow-hidden border-b border-border bg-surface"
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        setFocused(event.target.matches(':focus-visible'))
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      <div aria-roledescription={product ? 'slide' : undefined} role="group"
        aria-label={product ? `${active + 1} of ${slideCount}` : undefined}
        className="grid sm:min-h-[max(30rem,calc(100svh-var(--store-header-height,0px)))] sm:grid-cols-2">
        <div className="flex min-w-0 flex-col items-start justify-center px-5 py-8 sm:px-8 lg:pe-12 lg:ps-[max(2rem,calc((100vw-80rem)/2+2rem))]
          bg-[radial-gradient(circle_at_15%_25%,color-mix(in_srgb,var(--color-accent)_12%,transparent),transparent_48%),radial-gradient(circle_at_82%_78%,color-mix(in_srgb,white_9%,transparent),transparent_43%)]">
          <p className="flex items-center gap-3 text-xs font-bold tracking-[.19em] text-link uppercase">
            <span aria-hidden="true" className="h-0.5 w-7 bg-accent" /> Featured manga
          </p>
          <h1 ref={titleRef} tabIndex={-1} className="mt-5 font-display text-[clamp(2.375rem,5.5vw,4.8rem)] leading-[.9] font-extrabold uppercase sm:mt-6">
            Your next<br /><span className="text-accent">chapter.</span>
          </h1>
          <div className="mt-4 w-full space-y-1.5 sm:mt-5 sm:space-y-2">
            {loading ? (
              <>
                <Skeleton className="h-6 w-3/4 max-w-72" />
                <Skeleton className="h-4 w-1/2 max-w-40" />
              </>
            ) : (
              <>
                {product && <p className="text-xl leading-tight font-bold break-words sm:text-2xl">{product.title}</p>}
                <p className="max-w-[38ch] break-words text-sm text-muted">
                  {product?.authors.length ? `By ${product.authors.join(', ')}` : 'Physical manga volumes for your shelf.'}
                </p>
              </>
            )}
          </div>
          <a href="#catalog" onClick={product ? () => onShop(product.title) : undefined}
            className="mt-6 inline-flex min-h-11 w-fit items-center gap-3 rounded-sm bg-action px-4 font-bold hover:bg-action-hover">
            {product ? 'Find this series' : 'Browse manga'} <StoreIcon name="arrow" />
          </a>
        </div>
        <div className="relative isolate h-[clamp(23rem,112vw,35rem)] overflow-hidden border-t border-border bg-field sm:h-auto sm:border-t-0 sm:border-l">
          <CoverBackdrop manga={product} size={512} />
          {(loading || product) && (
            <div className={`absolute inset-x-3 top-3 grid place-items-center [container-type:size] ${loading || slideCount > 1 ? 'bottom-11' : 'bottom-3'}`}>
              <div className="aspect-[2/3] w-[min(100cqw,66.6667cqh)]">
                {loading
                  ? <Skeleton className="size-full" />
                  : <ProductCover key={product.id} manga={product} size={512} className="size-full" />}
              </div>
            </div>
          )}
          {slideCount > 1 && (
            <div role="group" aria-label="Featured manga controls" className="absolute inset-x-0 bottom-0 flex items-center justify-center">
              <p aria-live={playing ? 'off' : 'polite'} aria-atomic="true" className="sr-only">
                Slide {active + 1} of {slideCount}: {product.title}
              </p>
              <button type="button" aria-label="Previous featured manga" onClick={() => move(-1)}
                className="grid size-11 place-items-center rounded-sm text-muted hover:text-foreground focus-visible:outline-offset-[-3px]">
                <StoreIcon name="previous" className="size-4" />
              </button>
              <div className="flex items-center">
                {products.map((manga, index) => (
                  <button key={manga.id} type="button" aria-label={`Slide ${index + 1}: ${manga.title}`}
                    aria-current={index === active ? 'true' : undefined} onClick={() => setActive(index)}
                    className="group grid h-11 w-9 place-items-center rounded-sm focus-visible:outline-offset-[-3px]">
                    <span aria-hidden="true"
                      className="size-1.5 rounded-full bg-muted/70 transition-[width,height,background-color] duration-200
                        group-hover:bg-muted group-aria-[current=true]:h-1 group-aria-[current=true]:w-[26px]
                        group-aria-[current=true]:bg-accent motion-reduce:transition-none" />
                  </button>
                ))}
              </div>
              <button type="button" aria-label="Next featured manga" onClick={() => move(1)}
                className="grid size-11 place-items-center rounded-sm text-muted hover:text-foreground focus-visible:outline-offset-[-3px]">
                <StoreIcon name="next" className="size-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
