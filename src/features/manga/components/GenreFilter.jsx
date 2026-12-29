const genres = ['All', 'Action', 'Adventure', 'Comedy', 'Fantasy', 'Horror', 'Romance', 'Sci-Fi', 'Slice of Life']

export default function GenreFilter({ value, onChange, disabled }) {
  return (
    <div role="group" aria-label="Filter manga by genre" className="mt-3 flex max-w-full gap-2 overflow-x-auto pb-1 sm:mt-4">
      {genres.map((label) => {
        const genre = label === 'All' ? '' : label
        return (
          <button key={label} type="button" disabled={disabled} aria-pressed={!disabled && value === genre} onClick={() => onChange(genre)}
            className="min-h-11 shrink-0 rounded-full border border-border bg-field px-3 text-sm font-bold whitespace-nowrap text-muted
              transition-colors duration-150 enabled:hover:border-field-border enabled:hover:text-foreground
              aria-pressed:border-action aria-pressed:bg-action aria-pressed:text-foreground aria-pressed:enabled:hover:bg-action-hover
              disabled:cursor-not-allowed disabled:opacity-50
              focus-visible:outline-offset-[-3px] motion-reduce:transition-none">
            {label}
          </button>
        )
      })}
    </div>
  )
}
