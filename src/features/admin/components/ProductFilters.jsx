import { InputGroup, InputGroupInput } from '../../../components/ui/InputGroup.jsx'
import StoreIcon from '../../manga/components/StoreIcon.jsx'

const selectClass = 'min-h-11 w-full rounded-sm border border-field-border bg-field px-3 text-sm text-foreground focus-visible:border-link'

export default function ProductFilters({ search, genre, status, genres, onSearch, onGenre, onStatus }) {
  return (
    <div className="grid gap-3 border-b border-border pb-5 sm:grid-cols-2 xl:grid-cols-[minmax(14rem,1fr)_12rem_12rem]">
      <div>
        <label htmlFor="admin-product-search" className="mb-1.5 block text-xs font-bold tracking-wide text-muted uppercase">Search products</label>
        <InputGroup>
          <span className="grid w-11 shrink-0 place-items-center text-muted"><StoreIcon name="search" className="size-4" /></span>
          <InputGroupInput id="admin-product-search" type="search" value={search} maxLength={160}
            onChange={(event) => onSearch(event.target.value)} placeholder="Title or SKU" />
        </InputGroup>
      </div>
      <div>
        <label htmlFor="admin-product-genre" className="mb-1.5 block text-xs font-bold tracking-wide text-muted uppercase">Genre</label>
        <select id="admin-product-genre" className={selectClass} value={genre} onChange={(event) => onGenre(event.target.value)}>
          <option value="">All genres</option>
          {genres.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="admin-product-status" className="mb-1.5 block text-xs font-bold tracking-wide text-muted uppercase">Status</label>
        <select id="admin-product-status" className={selectClass} value={status} onChange={(event) => onStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>
    </div>
  )
}
