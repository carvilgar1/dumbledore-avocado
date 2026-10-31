import type { RefObject } from 'react'
import type { SpellSearch } from '../../hooks/useSpellSearch'
import { useI18n } from '../../i18n/I18nContext'
import type { SpellFilterOptions } from '../../types/spell'
import { Pagination } from '../common/Pagination'
import { SpellFilterBar } from '../spells/SpellFilterBar'
import { SpellTable } from '../spells/SpellTable'

type CatalogViewProps = {
  search: SpellSearch
  options: SpellFilterOptions
  loading: boolean
  loadError: string
  searchInputRef: RefObject<HTMLInputElement | null>
  onOpenSpell: (spellId: string) => void
}

export function CatalogView({ search, options, loading, loadError, searchInputRef, onOpenSpell }: CatalogViewProps) {
  const { text } = useI18n()

  return (
    <section className="catalog" aria-label={text.navCatalog}>
      <div className="catalog__header">
        <h1 className="page-title">{text.navCatalog}</h1>
        {!loading && !loadError ? <span className="catalog__count">{text.resultCount(search.filtered.length)}</span> : null}
      </div>

      <SpellFilterBar search={search} options={options} idPrefix="catalog" searchInputRef={searchInputRef} />

      {loading ? <p className="empty-note">{text.loadingSpells}</p> : null}
      {loadError ? <p className="empty-note empty-note--error">{loadError}</p> : null}

      {!loading && !loadError ? (
        <>
          <SpellTable spells={search.pageItems} emptyMessage={text.noMatches} onOpenSpell={onOpenSpell} />
          {search.filtered.length > 0 ? (
            <Pagination
              pagination={search.pagination}
              totalItems={search.filtered.length}
              pageSize={search.pageSize}
              onPageSizeChange={search.setPageSize}
            />
          ) : null}
        </>
      ) : null}
    </section>
  )
}
