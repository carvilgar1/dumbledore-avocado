import { PAGE_SIZE_OPTIONS } from '../../constants/config'
import type { Pagination as PaginationState } from '../../hooks/usePagination'
import { useI18n } from '../../i18n/I18nContext'
import { Icon } from './Icon'

type PaginationProps = {
  pagination: PaginationState
  totalItems: number
  pageSize: number
  onPageSizeChange: (pageSize: number) => void
}

export function Pagination({ pagination, totalItems, pageSize, onPageSizeChange }: PaginationProps) {
  const { text } = useI18n()
  const { currentPage, totalPages, visiblePages, goToPage, resultsStart, resultsEnd } = pagination

  return (
    <nav className="pagination" aria-label={text.resultsRange(resultsStart, resultsEnd, totalItems)}>
      <span className="pagination__range">{text.resultsRange(resultsStart, resultsEnd, totalItems)}</span>

      <div className="pagination__pages">
        <button
          type="button"
          className="icon-button"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label={text.previousPage}
        >
          <Icon name="chevronLeft" />
        </button>
        {visiblePages.map((page) => (
          <button
            type="button"
            key={page}
            className="pagination__page"
            onClick={() => goToPage(page)}
            aria-label={text.goToPage(page)}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </button>
        ))}
        <button
          type="button"
          className="icon-button"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label={text.nextPage}
        >
          <Icon name="chevronRight" />
        </button>
      </div>

      <label className="pagination__size">
        <span>{text.rowsPerPage}</span>
        <select className="select select--compact" value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
          {PAGE_SIZE_OPTIONS.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
    </nav>
  )
}
