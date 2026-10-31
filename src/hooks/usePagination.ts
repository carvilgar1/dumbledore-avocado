import { useState } from 'react'
import { buildVisiblePageNumbers } from '../utils/collections'

export function usePagination(totalItems: number, pageSize: number) {
  const [requestedPage, setRequestedPage] = useState(1)

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const currentPage = Math.min(requestedPage, totalPages)

  return {
    currentPage,
    totalPages,
    visiblePages: buildVisiblePageNumbers(currentPage, totalPages),
    resultsStart: totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1,
    resultsEnd: Math.min(totalItems, currentPage * pageSize),
    goToPage: (page: number) => setRequestedPage(Math.min(Math.max(1, page), totalPages)),
    resetPage: () => setRequestedPage(1),
  }
}

export type Pagination = ReturnType<typeof usePagination>
