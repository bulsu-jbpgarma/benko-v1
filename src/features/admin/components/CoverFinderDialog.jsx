import { useEffect, useState } from 'react'
import { getCoverProxyUrl, getCoverUrl } from '../../manga/services/mangaMetadata.js'
import { getMangaCovers, searchManga } from '../../manga/services/mangaDex.js'
import { Dialog } from '../../../components/ui/Dialog.jsx'

export default function CoverFinderDialog({ open, onOpenChange, onSelect }) {
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [covers, setCovers] = useState([])
  const [selectedManga, setSelectedManga] = useState(null)
  const [loading, setLoading] = useState(false)
  const [coverLoading, setCoverLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    const query = search.trim()
    if (!query) {
      return undefined
    }
    let active = true
    const timer = window.setTimeout(() => {
      setLoading(true)
      setError('')
      searchManga(query, 1).then(
        (response) => { if (active) setResults(response.items.slice(0, 10)) },
        (reason) => { if (active) { setResults([]); setError(reason.message) } },
      ).finally(() => { if (active) setLoading(false) })
    }, 500)
    return () => { active = false; window.clearTimeout(timer) }
  }, [open, search])

  function chooseManga(manga) {
    setSelectedManga(manga)
    setCovers([])
    setCoverLoading(true)
    setError('')
    getMangaCovers(manga.id).then(
      (items) => setCovers(items),
      (reason) => setError(reason.message),
    ).finally(() => setCoverLoading(false))
  }

  function changeSearch(value) {
    setSearch(value)
    setResults([])
    setSelectedManga(null)
    setCovers([])
    setError('')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Find Cover"
      description="Search MangaDex for artwork only. Enter product details manually.">
      <div className="space-y-4 p-5">
        <label htmlFor="cover-search" className="block text-sm font-bold">Search manga series</label>
        <input id="cover-search" type="search" value={search} maxLength={160}
          onChange={(event) => changeSearch(event.target.value)}
          placeholder="Search by title" autoFocus
          className="min-h-11 w-full rounded-sm border border-field-border bg-field px-3 focus-visible:border-link" />
        {loading && <p role="status" className="text-sm text-muted">Searching MangaDex…</p>}
        {error && <p role="alert" className="border-s-2 border-accent bg-field p-3 text-sm">{error}</p>}
        {!loading && search && !results.length && !error && <p className="text-sm text-muted">No manga found.</p>}
        {!selectedManga && results.length > 0 && (
          <div className="grid max-h-72 gap-2 overflow-y-auto sm:grid-cols-2">
            {results.map((manga) => (
              <button type="button" key={manga.id} onClick={() => chooseManga(manga)}
                className="flex min-h-16 items-center gap-3 rounded-sm border border-border p-2 text-left hover:border-link focus-visible:border-link">
                <img src={getCoverProxyUrl(manga, 256)} alt="" className="aspect-[2/3] w-10 object-contain"
                  onError={(event) => { event.currentTarget.hidden = true }} />
                <span className="font-bold">{manga.title}</span>
              </button>
            ))}
          </div>
        )}
        {selectedManga && (
          <>
            <button type="button" onClick={() => { setSelectedManga(null); setCovers([]) }}
              className="min-h-11 text-sm font-bold text-link underline">← Choose another manga</button>
            {coverLoading && <p role="status" className="text-sm text-muted">Loading volume covers…</p>}
            {!coverLoading && !covers.length && !error && <p className="text-sm text-muted">No volume covers found.</p>}
            <div className="grid max-h-[min(55vh,32rem)] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-4 md:grid-cols-5">
              {covers.map((cover) => {
                const manga = { id: selectedManga.id, cover }
                const src = getCoverProxyUrl(manga, 512)
                return (
                  <button type="button" key={cover.id} onClick={() => { onSelect(getCoverUrl(manga, 512)); onOpenChange(false) }}
                    className="group overflow-hidden rounded-sm border border-border text-left hover:border-link focus-visible:border-link">
                    <div className="grid aspect-[2/3] place-items-center bg-field">
                      <img src={src} alt={`Volume ${cover.volume || 'cover'} cover`} className="h-full w-full object-contain"
                        onError={(event) => { event.currentTarget.replaceWith(Object.assign(document.createElement('span'), { textContent: 'Image unavailable', className: 'p-2 text-center text-xs text-muted' })) }} />
                    </div>
                    <span className="block p-2 text-xs font-bold">{cover.volume ? `Volume ${cover.volume}` : 'No volume number'}{cover.locale ? ` · ${cover.locale}` : ''}</span>
                  </button>
                )
              })}
            </div>
          </>
        )}
        <div className="flex justify-end border-t border-border pt-4">
          <button type="button" onClick={() => onOpenChange(false)} className="min-h-11 rounded-sm border border-field-border px-4 font-bold hover:bg-field">Close</button>
        </div>
      </div>
    </Dialog>
  )
}
