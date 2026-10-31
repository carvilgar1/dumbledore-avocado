import { useMemo } from 'react'
import type { Spellbook } from '../../hooks/useSpellbook'
import { useI18n } from '../../i18n/I18nContext'
import { buildSummaryLookup, findSpellForEntry } from '../../services/spellLookup'
import type { OpenDialog } from '../../types/dialogs'
import type { SpellViewModel } from '../../types/spell'
import type { Notify } from '../../types/ui'
import { CastHistory } from './CastHistory'
import { CharacterHeader } from './CharacterHeader'
import { CharacterRoster } from './CharacterRoster'
import { ReadySpellList } from './ReadySpellList'
import { SlotLedger } from './SlotLedger'

type SpellbookViewProps = {
  spells: SpellViewModel[]
  spellbook: Spellbook
  openDialog: OpenDialog
  onOpenBook: () => void
  onOpenLevel: (level: number) => void
  onOpenSpell: (spellId: string) => void
  notify: Notify
}

export function SpellbookView({
  spells,
  spellbook,
  openDialog,
  onOpenBook,
  onOpenLevel,
  onOpenSpell,
  notify,
}: SpellbookViewProps) {
  const { text } = useI18n()
  const { viewedProfile: profile, isViewingOther: isReadOnly } = spellbook
  const summaryLookup = useMemo(() => buildSummaryLookup(spells), [spells])
  const createCharacter = () => openDialog({ kind: 'createCharacter' })

  if (!profile) {
    return (
      <section className="spellbook">
        <CharacterRoster spellbook={spellbook} openDialog={openDialog} onCreate={createCharacter} />
        <div className="spellbook__main empty-state">
          <h1 className="page-title">{text.noCharactersTitle}</h1>
          <p className="hint">{text.noCharactersBody}</p>
          <button type="button" className="button button--primary" onClick={createCharacter}>
            {text.newCharacter}
          </button>
        </div>
      </section>
    )
  }

  const openEntry = (entry: { spellId: string; name: string }) => {
    const spell = findSpellForEntry(spells, entry)
    if (spell) {
      onOpenSpell(spell.id)
    } else {
      notify(text.noSpellDetailFound, 'error')
    }
  }

  return (
    <section className="spellbook">
      <CharacterRoster spellbook={spellbook} openDialog={openDialog} onCreate={createCharacter} />

      <div className="spellbook__main" data-readonly={isReadOnly || undefined}>
        <CharacterHeader
          profile={profile}
          isReadOnly={isReadOnly}
          spellbook={spellbook}
          openDialog={openDialog}
          onOpenBook={onOpenBook}
        />

        <SlotLedger profile={profile} isReadOnly={isReadOnly} onAdjust={spellbook.adjustSlots} />

        <ReadySpellList
          profile={profile}
          isReadOnly={isReadOnly}
          summaryLookup={summaryLookup}
          onOpen={openEntry}
          onCastPrepared={spellbook.castPrepared}
          onCastFromBook={(entry) => spellbook.castFromBook(entry.id, entry.level)}
          onOpenCast={(entry) => openDialog({ kind: 'castWithMetamagic', bookEntryId: entry.id })}
          onOpenBook={onOpenBook}
          onOpenLevel={onOpenLevel}
        />

        <CastHistory history={profile.castHistory} />
      </div>
    </section>
  )
}
