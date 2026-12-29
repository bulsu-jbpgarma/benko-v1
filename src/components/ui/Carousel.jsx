import { createContext, useContext, useEffect, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'

const CarouselContext = createContext(null)
const options = { align: 'start' }

export function Carousel({ children, className = '', ...props }) {
  const [viewportRef, api] = useEmblaCarousel(options)
  const [scroll, setScroll] = useState({ previous: false, next: false })

  useEffect(() => {
    if (!api) return
    function update() {
      setScroll({ previous: api.canScrollPrev(), next: api.canScrollNext() })
    }
    update()
    api.on('select', update)
    api.on('reInit', update)
    return () => {
      api.off('select', update)
      api.off('reInit', update)
    }
  }, [api])

  function move(direction) {
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (direction === 'previous') api?.scrollPrev(instant)
    else api?.scrollNext(instant)
  }

  return (
    <CarouselContext.Provider value={{ viewportRef, scroll, move }}>
      <div role="region" aria-roledescription="carousel" data-slot="carousel" className={className}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          event.preventDefault()
          move(event.key === 'ArrowLeft' ? 'previous' : 'next')
        }} {...props}>
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

export function CarouselContent({ children, className = '' }) {
  const { viewportRef } = useContext(CarouselContext)
  return (
    <div ref={viewportRef} data-slot="carousel-content" className="overflow-hidden">
      <div className={`flex touch-pan-y ${className}`}>{children}</div>
    </div>
  )
}

export function CarouselItem({ children, className = '', ...props }) {
  return (
    <div role="group" aria-roledescription="slide" data-slot="carousel-item"
      className={`min-w-0 shrink-0 grow-0 ${className}`} {...props}>
      {children}
    </div>
  )
}

function CarouselControl({ direction, disabled, children, ...props }) {
  const { scroll, move } = useContext(CarouselContext)
  return (
    <button type="button" data-slot={`carousel-${direction}`} disabled={disabled || !scroll[direction]}
      onClick={() => move(direction)}
      className="grid size-11 place-items-center rounded-full border border-field-border text-muted hover:bg-field hover:text-foreground disabled:cursor-default disabled:opacity-45"
      {...props}>
      {children}
    </button>
  )
}

export function CarouselPrevious(props) {
  return <CarouselControl direction="previous" {...props} />
}

export function CarouselNext(props) {
  return <CarouselControl direction="next" {...props} />
}
