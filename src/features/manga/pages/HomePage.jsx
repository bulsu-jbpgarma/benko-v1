import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet'
import { useLocation, useNavigate } from 'react-router'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '../../../components/ui/Carousel.jsx'
import { Pagination, PaginationButton, PaginationContent, PaginationItem } from '../../../components/ui/Pagination.jsx'
import { useAuth } from '../../auth/context/useAuth.js'
import CatalogCard from '../components/CatalogCard.jsx'
import CatalogCardSkeleton from '../components/CatalogCardSkeleton.jsx'
import FeaturedCarousel from '../components/FeaturedCarousel.jsx'
import Footer from '../components/Footer.jsx'
import GenreFilter from '../components/GenreFilter.jsx'
import ShoppingCart from '../components/ShoppingCart.jsx'
import StoreHeader from '../components/StoreHeader.jsx'
import StoreIcon from '../components/StoreIcon.jsx'
import useMangaCatalog from '../hooks/useMangaCatalog.js'
import { getProduct } from '../products.js'
import { mangaPageSize } from '../services/mangaDex.js'

const gridClass = 'grid auto-rows-fr grid-cols-1 gap-(--catalog-gap) min-[350px]:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5'
const reservedGridHeight = 'calc(var(--catalog-rows) * var(--catalog-card-height, 28rem) + (var(--catalog-rows) - 1) * var(--catalog-gap))'
const arrivalsCount = 6

function ShelfSkeleton({ className, count }) {
  return (
    <ul aria-hidden="true" className={className}>
      {Array.from({ length: count }, (_, index) => <li key={index} className="min-w-0"><CatalogCardSkeleton /></li>)}
    </ul>
  )
}

function CatalogShelf({ id, title, items, loading, error, retry, empty, filtered, renderCard, pagination, onClearSearch, children }) {
  const gridArea = useRef(null)
  const grid = useRef(null)
  const showEmpty = !loading && !error && items.length === 0
  const measureFullGrid = !filtered && !loading && !error && items.length === mangaPageSize

  useLayoutEffect(() => {
    if (!measureFullGrid) return

    const area = gridArea.current
    const list = grid.current
    function measure() {
      const cardHeight = list.firstElementChild?.getBoundingClientRect().height
      if (cardHeight) area.style.setProperty('--catalog-card-height', `${cardHeight}px`)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [measureFullGrid])

  return (
    <section aria-labelledby={id} className="flex flex-col border-t border-border pt-7 sm:pt-9">
      <div className="mb-5 sm:mb-6">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <h2 id={id} tabIndex={-1} className="w-fit scroll-mt-[calc(var(--store-header-height,0px)+2rem)]
            font-display text-4xl leading-none font-bold text-accent uppercase sm:scroll-mt-[calc(var(--store-header-height,0px)+2.5rem)] sm:text-5xl">
            {title}
          </h2>
          {onClearSearch ? (
            <button type="button" onClick={onClearSearch} aria-label="Clear search" title="Clear search"
              className="grid size-11 shrink-0 place-items-center rounded-sm border border-border text-muted hover:bg-field hover:text-foreground">
              <StoreIcon name="close" />
            </button>
          ) : !error && (
            <p className="hidden shrink-0 text-sm text-muted sm:block">{loading ? 'Loading manga…' : `${items.length} ${items.length === 1 ? 'title' : 'titles'}`}</p>
          )}
        </div>
        {children}
      </div>
      <div ref={gridArea} aria-busy={loading} style={{ minHeight: reservedGridHeight }}
        className="flex flex-col [--catalog-gap:0.75rem] [--catalog-rows:10]
          min-[350px]:[--catalog-rows:5] sm:[--catalog-gap:1.25rem] lg:[--catalog-rows:3] xl:[--catalog-rows:2]">
        <p role="status" className={showEmpty ? 'grid flex-1 place-items-center p-4 text-center text-muted' : 'sr-only'}>
          {loading ? 'Loading manga…' : error ? '' : items.length ? `${items.length} ${items.length === 1 ? 'title' : 'titles'} found.` : empty}
        </p>
        {loading && <ShelfSkeleton className={gridClass} count={mangaPageSize} />}
        {error && (
          <div className="rounded-sm border border-border bg-surface p-4">
            <p role="alert">{error}</p>
            <button type="button" onClick={retry} className="mt-2 min-h-11 font-bold text-link underline underline-offset-4">
              Try again
            </button>
          </div>
        )}
        {!loading && !error && items.length > 0 && (
          <ul ref={grid} className={gridClass}>
            {items.map((manga) => <li key={manga.id} className="min-w-0">{renderCard(manga)}</li>)}
          </ul>
        )}
      </div>
      {pagination}
    </section>
  )
}

function CatalogPagination({ page, pageCount, disabled, onPageChange }) {
  if (pageCount < 2) return null

  return (
    <Pagination aria-label="Discover manga pages">
      <PaginationContent>
        <PaginationItem>
          <PaginationButton aria-label="Previous page" disabled={disabled || page === 1} onClick={() => onPageChange(page - 1)}>
            <StoreIcon name="previous" className="size-4" />
            <span className="hidden sm:inline">Previous</span>
          </PaginationButton>
        </PaginationItem>
        {Array.from({ length: pageCount }, (_, index) => {
          const number = index + 1
          return (
            <PaginationItem key={number}>
              <PaginationButton aria-label={`Page ${number}`} active={page === number} disabled={disabled} onClick={() => onPageChange(number)}>
                {number}
              </PaginationButton>
            </PaginationItem>
          )
        })}
        <PaginationItem>
          <PaginationButton aria-label="Next page" disabled={disabled || page >= pageCount} onClick={() => onPageChange(page + 1)}>
            <span className="hidden sm:inline">Next</span>
            <StoreIcon name="next" className="size-4" />
          </PaginationButton>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

function NewArrivals({ items, loading, renderCard }) {
  const hasSlides = loading || items.length > 0
  return (
    <section aria-labelledby="new-arrivals" className="pt-5">
      <Carousel aria-labelledby="new-arrivals" aria-busy={loading}>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 id="new-arrivals" tabIndex={-1} className="w-fit scroll-mt-[calc(var(--store-header-height,0px)+1.25rem)]
              font-display text-4xl leading-none font-bold text-accent uppercase sm:text-5xl">
              New arrivals
            </h2>
            {hasSlides && <p className="text-sm text-muted">Recent additions from the first catalog page.</p>}
          </div>
          {hasSlides && (
            <div className="flex shrink-0 gap-1.5">
              <CarouselPrevious aria-label="Previous new arrivals" disabled={loading}>
                <StoreIcon name="previous" className="size-4" />
              </CarouselPrevious>
              <CarouselNext aria-label="Next new arrivals" disabled={loading}>
                <StoreIcon name="next" className="size-4" />
              </CarouselNext>
            </div>
          )}
        </div>
        {hasSlides ? (
          <CarouselContent className="-ml-4 items-stretch px-1 py-1">
            {loading ? Array.from({ length: arrivalsCount }, (_, index) => (
              <CarouselItem key={index} aria-hidden="true" className="basis-[min(76%,15rem)] pl-4">
                <CatalogCardSkeleton />
              </CarouselItem>
            )) : items.map((manga, index) => (
              <CarouselItem key={manga.id} aria-label={`${index + 1} of ${items.length}`} className="basis-[min(76%,15rem)] pl-4">
                {renderCard(manga)}
              </CarouselItem>
            ))}
          </CarouselContent>
        ) : <p className="text-muted">No new arrivals to display yet.</p>}
      </Carousel>
    </section>
  )
}

export default function HomePage({ openCart = false }) {
  const location = useLocation()
  const navigate = useNavigate()
  const browsing = location.state?.browsing
  const [query, setQuery] = useState(browsing?.query ?? '')
  const [genre, setGenre] = useState(browsing?.genre ?? '')
  const [page, setPage] = useState(browsing?.page ?? 1)
  const cartDialog = useRef(null)
  const { user, items, itemCount, changeQuantity, addToCart } = useAuth()
  const searching = Boolean(query.trim())
  const initial = useMangaCatalog()
  const browse = useMangaCatalog('', !searching && page > 1, page)
  const search = useMangaCatalog(query, searching)
  const catalog = searching ? search : page > 1 ? browse : initial
  const matching = !searching && genre ? catalog.items.filter((manga) => manga.genres.includes(genre)) : catalog.items
  const emptyMessage = searching
    ? 'No books found.'
    : genre ? 'No books added yet.' : 'No manga are available to display.'
  const arrivals = [...initial.items].sort((first, second) => {
    const storeArrival = Number(Boolean(getProduct(second.id)?.newArrival)) - Number(Boolean(getProduct(first.id)?.newArrival))
    return storeArrival || second.createdAt - first.createdAt
  }).slice(0, arrivalsCount)
  const knownManga = new Map([...initial.items, ...catalog.items].map((manga) => [manga.id, manga]))
  const filteredPageCount = genre ? Math.max(1, Math.ceil(matching.length / mangaPageSize)) : catalog.pageCount

  useEffect(() => {
    if (openCart) cartDialog.current?.showModal()
  }, [openCart])

  function requestSignIn(from, intent) {
    navigate('/sign-in', { state: { from, intent, browsing: { query, genre, page } } })
  }

  function updateSearchInput(title) {
    setQuery(title)
    setPage(1)
  }

  function changePage(number) {
    if (number === page) return
    setPage(number)
    const heading = document.getElementById('catalog')
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView({
      block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  function changeGenre(value) {
    if (searching || value === genre) return
    setGenre(value)
    setPage(1)
  }

  function renderCard(manga) {
    const product = getProduct(manga.id)
    const quantity = items.find((item) => item.product.id === product?.id)?.quantity ?? 0
    return <CatalogCard manga={manga} product={product} quantity={quantity} browsing={{ query, genre, page }}
      onAdd={(item, title) => {
        if (!user) {
          const { pathname, search, hash } = window.location
          requestSignIn(pathname + search + hash, { type: 'add-to-cart', productId: item.id, title })
          return
        }
        addToCart(item, 1, title)
      }}
      onDetails={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        const history = window.history
        history.replaceState({
          ...history.state,
          usr: { ...history.state?.usr, browsing: { query, genre, page } },
        }, '')
      }} />
  }

  return (
    <div id="home" className="flex min-h-svh flex-col">
      <Helmet>
        <title>Manga Bookstore | Benko</title>
        <meta name="description" content="Explore Benko’s catalog of physical manga volumes. Your next chapter starts here." />
      </Helmet>
      <StoreHeader manga={[...knownManga.values()]} itemCount={itemCount}
        onOpenCart={() => {
          if (user) cartDialog.current.showModal()
          else requestSignIn('/cart')
        }} />
      <main id="main-content" tabIndex={-1} className="flex-1 scroll-mt-[var(--store-header-height,0px)]">
        <FeaturedCarousel products={initial.items.slice(0, 5)} loading={initial.loading} />
        <div className="mx-auto max-w-7xl space-y-12 px-4 pt-8 pb-14 sm:space-y-16 sm:px-8 sm:pt-12">
          <NewArrivals items={arrivals} loading={initial.loading} renderCard={renderCard} />
          <CatalogShelf id="catalog" title="Explore manga"
            items={matching} loading={catalog.loading} error={catalog.error} retry={catalog.retry}
            empty={emptyMessage} filtered={searching || Boolean(genre)}
            pagination={<div className={searching ? 'invisible' : undefined}>
              <CatalogPagination page={page} pageCount={(searching ? initial.pageCount : filteredPageCount) ?? initial.pageCount ?? 1}
                disabled={searching || (!catalog.loading && matching.length === 0)} onPageChange={changePage} />
            </div>}
            onClearSearch={searching ? () => { updateSearchInput(''); document.getElementById('catalog')?.focus() } : undefined}
            renderCard={renderCard}>
            <GenreFilter value={genre} onChange={changeGenre} disabled={searching} />
          </CatalogShelf>
        </div>
      </main>
      <Footer />
      {user && <ShoppingCart dialogRef={cartDialog}
        onClose={openCart ? () => navigate('/', { replace: true, state: { browsing: { query, genre, page } } }) : undefined}
        items={items.map((item) => {
          const manga = knownManga.get(item.product.mangaId)
          return { ...item, manga, title: manga?.title || item.title || item.product.sku || 'Manga volume' }
        })}
        onQuantityChange={changeQuantity} />}
    </div>
  )
}
