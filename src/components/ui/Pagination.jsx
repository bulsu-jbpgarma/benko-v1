export function Pagination(props) {
  return <nav data-slot="pagination" className="mt-10 flex justify-center" {...props} />
}

export function PaginationContent(props) {
  return <ul data-slot="pagination-content" className="flex flex-wrap items-center justify-center gap-1.5" {...props} />
}

export function PaginationItem(props) {
  return <li data-slot="pagination-item" className="flex items-center" {...props} />
}

export function PaginationButton({ active, children, ...props }) {
  const numbered = typeof children === 'number'
  return (
    <button type="button" data-slot="pagination-button" aria-current={active ? 'page' : undefined}
      className={`inline-flex h-11 shrink-0 items-center justify-center rounded-full border border-field-border text-center text-sm leading-none font-bold whitespace-nowrap text-muted tabular-nums
        hover:bg-field hover:text-foreground aria-[current=page]:border-accent aria-[current=page]:bg-accent aria-[current=page]:text-background
        disabled:cursor-default disabled:opacity-45 ${numbered ? 'w-11 p-0' : 'min-w-11 px-4'}`} {...props}>
      <span className="inline-flex h-full items-center justify-center gap-1.5 leading-none [&>svg]:shrink-0 [&>span]:leading-none">
        {children}
      </span>
    </button>
  )
}
