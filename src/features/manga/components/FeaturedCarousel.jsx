import { useState } from 'react'
import ProductCover from './ProductCover.jsx'
import StoreIcon from './StoreIcon.jsx'

export default function FeaturedCarousel({ products, onShop, titleRef }) {
  const [active, setActive] = useState(0)
  const product = products[active]
  const move = (step) => setActive((index) => (index + step + products.length) % products.length)

  return (
    <section aria-label="Featured manga" aria-roledescription="carousel" className="isolate overflow-hidden rounded-sm border border-border bg-surface">
      <div aria-roledescription="slide" role="group" aria-label={`${active + 1} of ${products.length}`}
        className="grid sm:grid-cols-[minmax(0,1fr)_minmax(0,.86fr)]">
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
          <p className="flex items-center gap-3 text-xs font-bold tracking-[.19em] text-link uppercase">
            <span aria-hidden="true" className="h-0.5 w-7 bg-accent" /> Featured manga
          </p>
          <h1 ref={titleRef} tabIndex={-1} className="mt-4 font-display text-[clamp(3.15rem,7.3vw,6.4rem)] leading-[.84] font-extrabold uppercase">
            Manga?<br /><span className="text-accent">We got you.</span>
          </h1>
          <p className="mt-5 text-lg leading-tight font-bold">{product.title} <span className="font-normal text-muted">/ Vol. {product.volume}</span></p>
          <p className="mt-2 max-w-[38ch] text-muted">{product.description}</p>
          <a href="#catalog" onClick={() => onShop(product.title)}
            className="mt-6 inline-flex min-h-11 w-fit items-center gap-3 rounded-sm bg-action px-4 font-bold hover:bg-action-hover">
            Shop this series <StoreIcon name="arrow" />
          </a>
        </div>
        <div className="relative isolate grid min-h-57 place-items-center overflow-hidden border-t border-border bg-[#251719] p-5 sm:border-t-0 sm:border-l sm:p-10">
          <div aria-hidden="true" className="absolute -z-10 size-[74%] max-h-75 max-w-75 rotate-45 border border-[#744039]" />
          <div aria-hidden="true" className="absolute -z-10 size-[64%] max-h-64 max-w-64 rotate-45 border border-[#59312e]" />
          <span aria-hidden="true" className="absolute bottom-4 left-4 font-display text-[clamp(5rem,13vw,10rem)] leading-none font-extrabold text-[#412628]">
            {product.edition}
          </span>
          <ProductCover product={product} className="w-[38%] max-w-[12rem] rotate-6 text-[clamp(1.15rem,3.5vw,2rem)] shadow-[9px_9px_0_#100e0e]" />
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2 sm:px-6">
        <p aria-live="polite" aria-atomic="true" className="text-xs font-bold tracking-[.14em] text-muted uppercase">
          {String(active + 1).padStart(2, '0')} / {String(products.length).padStart(2, '0')}
          <span className="sr-only">: {product.title}</span>
        </p>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous featured manga" onClick={() => move(-1)}
            className="grid size-11 place-items-center rounded-sm border border-field-border hover:bg-field"><StoreIcon name="previous" /></button>
          <button type="button" aria-label="Next featured manga" onClick={() => move(1)}
            className="grid size-11 place-items-center rounded-sm border border-field-border hover:bg-field"><StoreIcon name="next" /></button>
        </div>
      </div>
    </section>
  )
}
