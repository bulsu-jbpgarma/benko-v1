import { Pagination, PaginationButton, PaginationContent, PaginationItem } from '../../../components/ui/Pagination.jsx'
import { productPageSize } from '../../products/productValidation.js'

const adminPageSize = productPageSize

export default function ProductPagination({ page, total, onPageChange, loading = false, connected = false }) {
  const pageCount = total === null ? 1 : Math.max(1, Math.ceil(total / adminPageSize))
  const unavailable = total === null || total === 0
  return (
    <div className="border-t border-border pt-5">
      <p className="text-center text-sm text-muted" role="status">
        {unavailable
          ? connected ? 'No products to paginate.' : 'Pagination will be available when inventory is connected.'
          : `Showing ${(page - 1) * adminPageSize + 1}–${Math.min(page * adminPageSize, total)} of ${total}`}
      </p>
      <Pagination aria-label="Admin product pages">
        <PaginationContent>
          <PaginationItem><PaginationButton disabled={unavailable || loading || page <= 1} onClick={() => onPageChange(page - 1)}>Previous</PaginationButton></PaginationItem>
          <PaginationItem><PaginationButton active={!unavailable} disabled={unavailable || loading} aria-label={`Page ${page}`}>{page}</PaginationButton></PaginationItem>
          <PaginationItem><PaginationButton disabled={unavailable || loading || page >= pageCount} onClick={() => onPageChange(page + 1)}>Next</PaginationButton></PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
