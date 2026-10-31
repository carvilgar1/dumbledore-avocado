import type { Spellbook } from '../../hooks/useSpellbook'
import { useI18n } from '../../i18n/I18nContext'
import { characterSummary } from '../../services/casterClass'
import type { OpenDialog } from '../../types/dialogs'
import type { SpellbookProfile } from '../../types/spellbook'
import { Icon } from '../common/Icon'
import { Menu } from '../common/Popover'

type CharacterHeaderProps = {
  profile: SpellbookProfile
  isReadOnly: boolean
  spellbook: Spellbook
  openDialog: OpenDialog
  onOpenBook: () => void
}

export function CharacterHeader({ profile, isReadOnly, spellbook, openDialog, onOpenBook }: CharacterHeaderProps) {
  const { text, language } = useI18n()

  return (
    <>
      <header className="character">
        <div className="character__identity">
          <h1 className="page-title">{profile.name}</h1>
          <p className="character__meta">
            <span>{characterSummary(profile, language, text)}</span>
            <span className="badge">{profile.isPreparedSpellcasting ? text.prepared : text.spontaneous}</span>
          </p>
        </div>

        {isReadOnly ? null : (
          <div className="character__actions">
            <button type="button" className="button" onClick={() => openDialog({ kind: 'confirmRest' })}>
              <Icon name="moon" />
              {text.rest}
            </button>
            <button type="button" className="button button--primary" onClick={onOpenBook}>
              <Icon name="book" />
              {text.bookTitle}
            </button>
            <button type="button" className="button" onClick={() => openDialog({ kind: 'metamagic' })}>
              <Icon name="wand" />
              {text.metamagicButton}
            </button>
            <Menu
              label={text.moreActions}
              trigger={<Icon name="more" />}
              items={[
                { label: text.editCharacter, onSelect: () => openDialog({ kind: 'editCharacter' }) },
                { label: text.duplicateCharacter, onSelect: spellbook.duplicateActive },
                { label: text.exportCharacter, onSelect: spellbook.exportActive },
                { label: text.resetCharacter, onSelect: () => openDialog({ kind: 'confirmReset' }), tone: 'danger' },
                { label: text.deleteCharacter, onSelect: () => openDialog({ kind: 'confirmDelete' }), tone: 'danger' },
              ]}
            />
          </div>
        )}
      </header>

      {isReadOnly ? (
        <div className="readonly-banner" role="status">
          <Icon name="eye" />
          <p>{text.readOnlyNotice}</p>
          <button type="button" className="button button--primary button--small" onClick={() => spellbook.pinProfile(profile.id)}>
            <Icon name="pin" />
            {text.pinActive}
          </button>
        </div>
      ) : null}
    </>
  )
}
