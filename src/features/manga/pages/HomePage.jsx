import { useRef, useState } from 'react'
import FeaturedCarousel from '../components/FeaturedCarousel.jsx'
import MangaCard from '../components/MangaCard.jsx'
import ShoppingCart from '../components/ShoppingCart.jsx'
import StoreHeader from '../components/StoreHeader.jsx'
import useCart from '../hooks/useCart.js'
import sampleManga from '../sampleManga.js'

const genres = ['All', ...new Set(sampleManga.map(({ genre }) => genre))]
const bestSellers = sampleManga.filter(({ collection }) => collection === 'best-seller')
const newArrivals = sampleManga.filter(({ collection }) => collection === 'new-arrival')
const featured = [bestSellers[0], newArrivals[1], newArrivals[3]]

function ProductShelf({ id, label, title, products, renderCard, children }) {
  return (
    <section aria-labelledby={id} className="border-t border-border pt-5">
      <p className="text-xs font-bold tracking-[.16em] text-link uppercase">{label}</p>
      <h2 id={id} tabIndex={-1} className="mt-1 w-fit scroll-mt-5 font-display text-4xl leading-none font-bold uppercase sm:text-5xl">
        {title}
      </h2>
      {children}
      {products.length > 0 && (
        <ul className="mt-5 grid grid-cols-1 gap-3 min-[350px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {products.map((product) => <li key={product.id} className="min-w-0">{renderCard(product)}</li>)}
        </ul>
      )}
    </section>
  )
}

function StoreFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-9 sm:grid-cols-[1fr_auto_auto] sm:gap-12 sm:px-8">
        <section aria-labelledby="about">
          <h2 id="about" tabIndex={-1} className="w-fit font-display text-3xl leading-none font-extrabold uppercase">
            About Manga<span className="text-accent">quilla</span>
          </h2>
          <p className="mt-3 max-w-[39ch] text-muted">A manga bookstore for collectors and first-time fans. Find physical volumes to start a series or fill the gaps on your shelf.</p>
        </section>
        <nav aria-label="Shop links">
          <p className="text-xs font-bold tracking-widest text-link uppercase">Shop</p>
          <ul className="mt-2 text-sm text-muted">
            <li><a className="inline-flex min-h-11 items-center hover:text-foreground" href="#catalog">Products</a></li>
            <li><a className="inline-flex min-h-11 items-center hover:text-foreground" href="#new-arrivals">New arrivals</a></li>
            <li><a className="inline-flex min-h-11 items-center hover:text-foreground" href="#sign-in">Account</a></li>
          </ul>
        </nav>
        <div>
          <p className="text-xs font-bold tracking-widest text-link uppercase">Catalog preview</p>
          <p className="mt-3 max-w-[26ch] text-sm text-muted">Titles, prices, and ratings are sample data. Prices shown in USD.</p>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-4 py-4 text-sm text-muted sm:px-8">© {new Date().getFullYear()} Mangaquilla</p>
      </div>
    </footer>
  )
}

export default function HomePage({ titleRef }) {
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('All')
  const [announcement, setAnnouncement] = useState('')
  const cartDialog = useRef(null)
  const { items, itemCount, changeQuantity } = useCart()
  const searchTerm = query.trim().toLowerCase()
  const filtering = Boolean(searchTerm) || genre !== 'All'
  const results = filtering ? sampleManga.filter((product) =>
    (genre === 'All' || product.genre === genre)
    && `${product.title} vol. ${product.volume}`.toLowerCase().includes(searchTerm),
  ) : bestSellers

  function searchProducts(event) {
    event.preventDefault()
    window.location.hash = 'catalog'
    document.getElementById('catalog')?.focus()
  }

  function shopSeries(title) {
    setQuery(title)
    setGenre('All')
  }

  function renderCard(product) {
    const quantity = items.find((item) => item.product.id === product.id)?.quantity ?? 0
    return <MangaCard product={product} quantity={quantity} onAdd={() => {
      changeQuantity(product, 1)
      setAnnouncement(`${product.title}, volume ${product.volume}. ${quantity + 1} in your cart.`)
    }} />
  }

  return (
    <div id="home">
      <StoreHeader query={query} onQueryChange={setQuery} onSearch={searchProducts} itemCount={itemCount}
        onOpenCart={() => cartDialog.current.showModal()} />
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-7xl space-y-10 px-4 pt-5 pb-14 sm:space-y-14 sm:px-8 sm:pt-8">
        <FeaturedCarousel products={featured} onShop={shopSeries} titleRef={titleRef} />
        <ProductShelf id="catalog" label="01 / Shop by genre" title={filtering ? 'Products' : 'Best-selling manga'}
          products={results} renderCard={renderCard}>
          <div role="group" aria-label="Filter products by genre" className="mt-4 flex flex-wrap gap-2">
            {genres.map((option) => (
              <button key={option} type="button" aria-pressed={option === genre} onClick={() => setGenre(option)}
                className="min-h-11 rounded-sm border border-field-border px-3 text-sm font-bold text-muted hover:bg-field aria-pressed:border-link aria-pressed:text-foreground">
                {option === 'All' ? 'All genres' : option}
              </button>
            ))}
          </div>
          <p role="status" className={filtering ? 'mt-3 text-sm text-muted' : 'sr-only'}>
            {results.length ? `${results.length} ${results.length === 1 ? 'volume' : 'volumes'} found.` : 'No matching volumes. Try another title or genre.'}
          </p>
          {filtering && (
            <button type="button" className="min-h-11 font-bold text-link underline underline-offset-4" onClick={() => {
              setQuery('')
              setGenre('All')
              document.getElementById('catalog')?.focus()
            }}>
              Clear filters
            </button>
          )}
        </ProductShelf>
        <ProductShelf id="new-arrivals" label="02 / Fresh on the shelf" title="New arrivals"
          products={newArrivals} renderCard={renderCard} />
      </main>
      <StoreFooter />
      <p role="status" className="sr-only">{announcement}</p>
      <ShoppingCart dialogRef={cartDialog} items={items} onQuantityChange={changeQuantity} />
    </div>
  )
}
