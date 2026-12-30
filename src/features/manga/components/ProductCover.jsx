import { useState } from 'react'
import Skeleton from '../../../components/ui/Skeleton.jsx'
import { getCoverProxyUrl, getSavedCoverProxyUrl } from '../services/mangaMetadata.js'

export function CoverBackdrop({ manga, size = 256, active = true }) {
  const src = getSavedCoverProxyUrl(manga?.imageUrl, size) || manga?.imageUrl || getCoverProxyUrl(manga, size)
  const [loadedSource, setLoadedSource] = useState(null)
  if (!src) return null

  return (
    <img key={src} src={src} alt="" aria-hidden="true" loading="lazy" decoding="async"
      onLoad={() => setLoadedSource(src)}
      className={`pointer-events-none absolute inset-0 size-full scale-110 object-cover blur-2xl
        transition-opacity duration-700 motion-reduce:transition-none
        ${active && loadedSource === src ? 'opacity-100' : 'opacity-0'}`} />
  )
}

export default function ProductCover({ manga, size = 256, className = '', priority = false }) {
  const [loadedSource, setLoadedSource] = useState(null)
  const [failedSource, setFailedSource] = useState(null)
  const src = getSavedCoverProxyUrl(manga?.imageUrl, size) || manga?.imageUrl || getCoverProxyUrl(manga, size)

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
           loading={priority ? 'eager' : 'lazy'}
           fetchPriority={priority ? 'high' : undefined}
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
