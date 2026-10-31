import { useDeferredValue, useMemo, useState } from 'react'
import { parseSearchQuery, removeQueryToken, upsertQueryToken } from '../services/searchQuery'
import { filterSpells } from '../services/spellFilter'
import type { QueryTokenKey } from '../types/query'
import type { SpellViewModel } from '../types/spell'
import { paginateItems } from '../utils/collections'
import { usePagination } from './usePagination'

export function useSpellSearch(spells: SpellViewModel[], defaultPageSize: number) {
  const [queryTerm, setQueryTerm] = useState('')
  const [textTerm, setTextTerm] = useState('')
  const [pageSize, setPageSizeState] = useState(defaultPageSize)

  const parsedQuery = useMemo(() => parseSearchQuery(queryTerm), [queryTerm])
  // Typing stays responsive on slow phones; the list catches up when the device is idle.
  const deferredQuery = useDeferredValue(parsedQuery)
  const deferredText = useDeferredValue(textTerm)
  const filtered = useMemo(
    () => filterSpells(spells, deferredQuery, deferredText),
    [spells, deferredQuery, deferredText],
  )
  const pagination = usePagination(filtered.length, pageSize)
  const pageItems = useMemo(
    () => paginateItems(filtered, pagination.currentPage, pageSize),
    [filtered, pagination.currentPage, pageSize],
  )

  const { resetPage } = pagination

  return {
    queryTerm,
    textTerm,
    parsedQuery,
    hasFilters: queryTerm.trim() !== '' || textTerm.trim() !== '',
    filtered,
    pageItems,
    pageSize,
    pagination,
    setQueryTerm: (value: string) => {
      setQueryTerm(value)
      resetPage()
    },
    setTextTerm: (value: string) => {
      setTextTerm(value)
      resetPage()
    },
    setPageSize: (value: number) => {
      setPageSizeState(value)
      resetPage()
    },
    applyToken: (key: QueryTokenKey, value: string) => {
      setQueryTerm((current) => upsertQueryToken(current, key, value))
      resetPage()
    },
    removeToken: (key: QueryTokenKey) => {
      setQueryTerm((current) => removeQueryToken(current, key))
      resetPage()
    },
    reset: () => {
      setQueryTerm('')
      setTextTerm('')
      resetPage()
    },
  }
}

export type SpellSearch = ReturnType<typeof useSpellSearch>
