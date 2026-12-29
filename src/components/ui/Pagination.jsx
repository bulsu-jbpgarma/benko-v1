export function Pagination(props) {
  return <nav data-slot="pagination" className="mt-6 flex justify-center" {...props} />
}

export function PaginationContent(props) {
  return <ul data-slot="pagination-content" className="flex flex-wrap items-center justify-center gap-1.5" {...props} />
}

export function PaginationItem(props) {
  return <li data-slot="pagination-item" {...props} />
}

export function PaginationButton({ active, children, ...props }) {
  return (
    <button type="button" data-slot="pagination-button" aria-current={active ? 'page' : undefined}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-sm border border-field-border px-2 text-sm font-bold text-muted
        hover:bg-field hover:text-foreground aria-[current=page]:border-link aria-[current=page]:bg-action aria-[current=page]:text-foreground
        disabled:cursor-default disabled:opacity-45" {...props}>
      {children}
    </button>
  )
}
