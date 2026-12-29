function CoverIllustration({ product }) {
  const { ink, paper, accent, seriesId, volume } = product

  return (
    <svg aria-hidden="true" viewBox="0 0 200 195" className="absolute inset-x-0 bottom-0 h-[69%] w-full" preserveAspectRatio="xMidYMax slice">
      {seriesId === 'crimson-circuit' && (
        <>
          <circle cx="125" cy="82" r="59" fill={accent} />
          <path d="M-10 176 84 86l19 20-94 90M44 201l136-130 12 12L69 201M99 207l110-103v21l-85 83" fill={paper} />
          <path d="m30 183 83-79 24-5 18 18-9 21-70 59H42Z" fill={ink} stroke={paper} strokeWidth="2" />
          <path d="m86 154 36-33 15-4m-99 49 23-23m85-61 29-29" fill="none" stroke={ink} strokeWidth="3" />
        </>
      )}
      {seriesId === 'lanterns-of-aster' && (
        <>
          <path d="M100 16a79 79 0 0 1 79 79v100H21V95a79 79 0 0 1 79-79Z" fill={accent} />
          <path d="M100 27a68 68 0 0 1 68 68v100H32V95a68 68 0 0 1 68-68Z" fill={ink} />
          <circle cx="128" cy="67" r="28" fill={paper} />
          <path d="M25 155h150v40H25Zm24-9 18-18 18 18v49H49Zm62-10 27-29 27 29v59h-54Z" fill={accent} />
          <path d="M71 150v18m61-22v27m15-23v29M84 72v34m-7-17h14" stroke={paper} strokeWidth="4" />
        </>
      )}
      {seriesId === 'paper-moons' && (
        <>
          <circle cx="98" cy="94" r="72" fill={accent} />
          <path d="M98 29a60 60 0 1 0 53 87 52 52 0 0 1-53-87Z" fill={paper} />
          <path d="m11 128 63-15 16 67-63 15Zm97-4 73 12-9 57-73-11Z" fill={paper} stroke={ink} strokeWidth="3" />
          <path d="m26 143 41-10m-38 22 33-8m57 0 46 7m-48 4 38 6" stroke={ink} strokeWidth="2" />
          <path d="m157 47 4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill={paper} />
        </>
      )}
      {seriesId === 'last-stop-midnight' && (
        <>
          <circle cx="146" cy="57" r="37" fill={paper} />
          <path d="M0 115h200v11H0Zm0 21h200v8H0Zm0 20h200v4H0Z" fill={accent} />
          <path d="m22 149 35-44h73l40 31v39H22Z" fill={ink} stroke={paper} strokeWidth="3" />
          <path d="m41 146 24-29h55l28 29Z" fill={accent} />
          <path d="M82 117v29m33-29 10 29M26 162h142M19 184h168" stroke={paper} strokeWidth="3" />
          <path d="M62 174a10 10 0 0 1-20 0m110 0a10 10 0 0 1-20 0" stroke={paper} strokeWidth="3" />
        </>
      )}
      {volume === 2 && <path d="M0 189h200v6H0Z" fill={accent} />}
    </svg>
  )
}

export default function ProductCover({ product, className = '' }) {
  if (product.image) {
    return <img className={`aspect-[2/3] object-contain ${className}`} src={product.image} alt=""
      width="200" height="300" loading="lazy" decoding="async" />
  }

  return (
    <div aria-hidden="true" className={`relative isolate aspect-[2/3] overflow-hidden border-l-[.35em] border-black/30 ${className}`}
      style={{ backgroundColor: product.ink, color: product.paper }}>
      <CoverIllustration product={product} />
      <div className="absolute inset-x-[9%] top-[6%] border-t border-current pt-[4%]">
        <p className="font-display text-[.36em] font-bold tracking-[.2em] uppercase">Mangaquilla · {product.edition}</p>
        <p className="mt-[3%] font-display text-[1em] leading-[.83] font-extrabold uppercase">{product.title}</p>
      </div>
      <span className="absolute right-[6%] bottom-[5%] bg-[#fff7f5] px-[5%] font-display text-[.77em] leading-tight font-bold text-[#100e0e]">
        {String(product.volume).padStart(2, '0')}
      </span>
    </div>
  )
}
