import { useState } from 'react'
import type { RefObject } from 'react'
import type { SpellSearch } from '../../hooks/useSpellSearch'
import { useI18n } from '../../i18n/I18nContext'
import { extractSchoolBase } from '../../services/spellContent'
import type { QueryTokenKey } from '../../types/query'
import type { SpellFilterOptions } from '../../types/spell'
import { Icon } from '../common/Icon'
import { FilterSelect } from './FilterSelect'

type SpellFilterBarProps = {
  search: SpellSearch
  options: SpellFilterOptions
  idPrefix: string
  searchInputRef?: RefObject<HTMLInputElement | null>
  compact?: boolean
}

export function SpellFilterBar({ search, options, idPrefix, searchInputRef, compact = false }: SpellFilterBarProps) {
  const { text } = useI18n()
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false)
  const { parsedQuery } = search

  const setToken = (key: QueryTokenKey) => (value: string) =>
    value ? search.applyToken(key, value) : search.removeToken(key)
  const toOptions = (values: string[]) => values.map((value) => ({ value, label: value }))
  const advancedId = `${idPrefix}-advanced`

  return (
    <div className={`filter-bar ${compact ? 'filter-bar--compact' : ''}`.trim()}>
      <div className="filter-bar__row">
        <label className="search-field">
          <Icon name="search" />
          <input
            ref={searchInputRef}
            type="search"
            aria-label={text.searchLabel}
            placeholder={text.searchPlaceholder}
            value={search.textTerm}
            onChange={(event) => search.setTextTerm(event.target.value)}
          />
          <kbd aria-hidden="true">/</kbd>
        </label>

        <div className="filter-bar__selects">
          <FilterSelect
            label={text.school}
            allLabel={text.allSchools}
            value={parsedQuery.school ? extractSchoolBase(parsedQuery.school) : ''}
            options={toOptions(options.schools)}
            onChange={setToken('school')}
          />
          <FilterSelect
            label={text.class}
            allLabel={text.allClasses}
            value={parsedQuery.className ?? ''}
            options={toOptions(options.classes)}
            onChange={setToken('class')}
          />
          <FilterSelect
            label={text.level}
            allLabel={text.allLevels}
            value={parsedQuery.level != null ? String(parsedQuery.level) : ''}
            options={options.levels.map((level) => ({ value: String(level), label: text.levelOption(level) }))}
            onChange={setToken('level')}
          />
          {options.sources.length > 1 && !compact ? (
            <FilterSelect
              label={text.source}
              allLabel={text.allSources}
              value={parsedQuery.source ?? ''}
              options={toOptions(options.sources)}
              onChange={setToken('source')}
            />
          ) : null}
        </div>

        <div className="filter-bar__actions">
          {compact ? null : (
            <button
              type="button"
              className="button button--quiet"
              aria-expanded={isAdvancedOpen}
              aria-controls={advancedId}
              onClick={() => setIsAdvancedOpen((current) => !current)}
            >
              {text.advancedQuery}
            </button>
          )}
          {search.hasFilters ? (
            <button type="button" className="button button--quiet" onClick={search.reset}>
              {text.clearFilters}
            </button>
          ) : null}
        </div>
      </div>

      {isAdvancedOpen ? (
        <div className="filter-bar__advanced" id={advancedId}>
          <input
            className="input input--mono"
            type="search"
            list={`${idPrefix}-suggestions`}
            aria-label={text.advancedQuery}
            placeholder={text.advancedQueryPlaceholder}
            value={search.queryTerm}
            onChange={(event) => search.setQueryTerm(event.target.value)}
          />
          <datalist id={`${idPrefix}-suggestions`}>
            {options.suggestions.map((suggestion) => (
              <option key={suggestion} value={suggestion} />
            ))}
          </datalist>
          <p className="hint">{text.advancedQueryHelp}</p>
        </div>
      ) : null}
    </div>
  )
}
