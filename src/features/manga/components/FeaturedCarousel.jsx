import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import Skeleton from '../../../components/ui/Skeleton.jsx'
import ProductCover, { CoverBackdrop } from './ProductCover.jsx'
import StoreIcon from './StoreIcon.jsx'
import formatPrice from '../formatPrice.js'
import { getProduct } from '../products.js'

const motionPreference = '(prefers-reduced-motion: reduce)'
const rotationDelay = 4000

export default function FeaturedCarousel({ products, loading }) {
  const [active, setActive] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(motionPreference).matches)
  const [focused, setFocused] = useState(false)
  const slideCount = products.length
  const product = products[active]
  const featuredProduct = product ? getProduct(product.id) : undefined
  const playing = !reducedMotion && !focused && slideCount > 1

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
      className="relative isolate overflow-hidden bg-surface"
      onFocusCapture={(event) => {
        setFocused(event.target.matches('a:focus-visible, button:focus-visible'))
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {products.map((manga, index) => (
          <CoverBackdrop key={manga.id} manga={manga} size={512} active={index === active} />
        ))}
        <div className="absolute inset-0 bg-linear-to-r from-background/95 via-background/85 to-background/60" />
      </div>
      <div aria-roledescription={product ? 'slide' : undefined} role="group"
        aria-label={product ? `${active + 1} of ${slideCount}` : undefined}
        className="relative grid sm:min-h-[max(26rem,calc(100svh-var(--store-header-height,0px)-5rem))] sm:grid-cols-2">
        <div className="flex min-w-0 flex-col items-start justify-center px-5 py-8 sm:px-8 lg:pe-12 lg:ps-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <p className="flex items-center gap-3 text-xs font-bold tracking-[.19em] text-link uppercase">
            <span aria-hidden="true" className="h-0.5 w-7 bg-accent" /> Featured manga
          </p>
          <h1 tabIndex={-1} className="mt-5 font-display text-[clamp(2.375rem,5.5vw,4.8rem)] leading-[.9] font-extrabold uppercase sm:mt-6">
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
                {product && <p className="min-h-[2.25rem] text-xl leading-tight font-bold break-words sm:min-h-[3rem] sm:text-2xl">{product.title}</p>}
                <p className="min-h-5 max-w-[38ch] break-words text-sm text-muted">
                  {product?.authors.length ? `By ${product.authors.join(', ')}` : ''}
                </p>
                <div className="min-h-8 pt-1">
                  {product?.genres?.length > 0 && <ul aria-label="Genres" className="flex flex-wrap gap-1.5">
                    {product.genres.slice(0, 3).map((genre) => <li key={genre} className="rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-muted">{genre}</li>)}
                  </ul>}
                </div>
                <div className="min-h-[4.5rem] pt-2">
                  {product?.description && <p className="line-clamp-3 max-w-[48ch] text-sm leading-relaxed text-muted">{product.description}</p>}
                </div>
              </>
            )}
          </div>
          <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6">
            <Link to={product ? `/products/${product.id}` : '#catalog'}
              className="inline-flex min-h-11 items-center gap-3 rounded-sm bg-action px-4 font-bold hover:bg-action-hover">
              {product ? 'View Details' : 'Explore Manga'} <StoreIcon name="arrow" />
            </Link>
            {product && <a href="#catalog" className="inline-flex min-h-11 items-center gap-3 rounded-sm border border-field-border px-4 font-bold text-muted hover:border-link hover:text-foreground">
              Explore Manga
            </a>}
          </div>
        </div>
        <div className="relative isolate h-[clamp(23rem,112vw,35rem)] overflow-visible sm:h-auto">
          {(loading || product) && (
            <div className={`absolute inset-x-3 top-3 grid place-items-center [container-type:size] ${loading || slideCount > 1 ? 'bottom-11' : 'bottom-3'}`}>
              <div className="relative aspect-[2/3] w-[min(100cqw,66.6667cqh)]">
                {loading
                  ? <Skeleton className="size-full" />
                  : (
                    <>
                      <ProductCover key={product.id} manga={product} size={512} className="size-full" />
                      {featuredProduct && (
                        <div
                          aria-label={`${featuredProduct.demo ? 'Sample price' : 'Price'} ${formatPrice(featuredProduct.price)}`}
                            className="absolute right-[clamp(-14px,-3cqw,-8px)] bottom-0 z-20 isolate
                            w-[clamp(7rem,39cqw,11.5rem)] bg-action px-[clamp(.75rem,3cqw,1rem)] py-[clamp(.5rem,2cqw,.625rem)]
                            text-center font-display text-[clamp(1.5rem,6.5cqw,2rem)] leading-none font-bold text-white
                            drop-shadow-[0_3px_4px_rgb(0_0_0_/_0.35)] [clip-path:polygon(10px_0,100%_0,100%_100%,10px_100%,0_50%)]
                            before:absolute before:-left-3 before:-top-1 before:-z-10 before:size-6 before:bg-action-hover
                            before:[clip-path:polygon(100%_0,100%_100%,0_100%)]"
                        >
                          {formatPrice(featuredProduct.price)}
                          {featuredProduct.demo && <span className="mt-1 block font-sans text-[.6rem] font-bold tracking-[.08em] uppercase">Sample price</span>}
                        </div>
                      )}
                    </>
                  )}
              </div>
            </div>
          )}
        </div>
        {slideCount > 1 && (
          <div role="group" aria-label="Featured manga controls" className="absolute inset-x-0 bottom-0 mx-auto flex w-fit items-center justify-center">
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
    </section>
  )
}
