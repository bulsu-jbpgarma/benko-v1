import { useState } from 'react'
import Skeleton from '../../../components/ui/Skeleton.jsx'
import { getCoverUrl } from '../services/mangaMetadata.js'

function getCoverSource(manga, size) {
  const url = getCoverUrl(manga, size)
  return url ? `/api/mangadex${new URL(url).pathname}` : null
}

export function CoverBackdrop({ manga, size = 256 }) {
  const src = getCoverSource(manga, size)
  if (!src) return null

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <img key={src} src={src} alt="" loading="lazy" decoding="async"
        className="absolute inset-0 size-full scale-125 object-cover blur-[36px]"
        onError={(event) => { event.currentTarget.hidden = true }} />
      <div className="absolute inset-0 bg-background/65" />
    </div>
  )
}

export default function ProductCover({ manga, size = 256, className = '' }) {
  const [loadedSource, setLoadedSource] = useState(null)
  const [failedSource, setFailedSource] = useState(null)
  const src = getCoverSource(manga, size)

  if (src && src !== failedSource) {
    return (
      <div className={`relative aspect-[2/3] ${className}`}>
        {loadedSource !== src && <Skeleton className="absolute inset-0" />}
        <img
          key={src}
          src={src}
          alt=""
          width={size}
          height={size * 1.5}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoadedSource(src)}
          onError={() => setFailedSource(src)}
          className="absolute inset-0 size-full object-contain drop-shadow-[0_3px_5px_rgb(0_0_0_/_0.24)]"
        />
      </div>
    )
  }

  return (
    <div className={`grid aspect-[2/3] place-content-center border border-border bg-field px-2 text-center text-xs text-muted ${className}`}>
      Cover unavailable
    </div>
  )
}
