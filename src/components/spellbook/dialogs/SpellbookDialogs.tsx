import { Fragment } from 'react'
import type { Spellbook } from '../../../hooks/useSpellbook'
import { useI18n } from '../../../i18n/I18nContext'
import { getKnownMetamagic } from '../../../services/metamagic'
import type { OpenDialog, SpellbookDialog } from '../../../types/dialogs'
import { ConfirmDialog } from '../../common/ConfirmDialog'
import { CastMetamagicDialog } from './CastMetamagicDialog'
import { CharacterDialog } from './CharacterDialog'
import { MetamagicDialog } from './MetamagicDialog'
import { PrepareDialog } from './PrepareDialog'

type SpellbookDialogsProps = {
  dialogs: SpellbookDialog[]
  spellbook: Spellbook
  openDialog: OpenDialog
  closeDialog: () => void
}

export function SpellbookDialogs({ dialogs, spellbook, openDialog, closeDialog }: SpellbookDialogsProps) {
  const { text } = useI18n()
  const profile = spellbook.activeProfile
  const knownMetamagic = profile ? getKnownMetamagic(profile, text) : []
  const manageMetamagic = () => openDialog({ kind: 'metamagic' })
  const findBookEntry = (bookEntryId: string) => profile?.bookSpells.find((entry) => entry.id === bookEntryId)

  const renderDialog = (dialog: SpellbookDialog) => {
    if (dialog.kind === 'createCharacter') {
      return <CharacterDialog onSubmit={spellbook.createProfile} onClose={closeDialog} />
    }
    if (dialog.kind === 'confirmDeleteMany') {
      const names = spellbook.store.profiles
        .filter((item) => dialog.profileIds.includes(item.id))
        .map((item) => item.name)
        .join(', ')
      return (
        <ConfirmDialog
          title={text.deleteManyConfirmTitle(dialog.profileIds.length)}
          message={text.deleteManyConfirmMessage(names)}
          confirmLabel={text.delete}
          onConfirm={() => spellbook.deleteProfiles(dialog.profileIds)}
          onClose={closeDialog}
        />
      )
    }
    if (!profile) {
      return null
    }

    switch (dialog.kind) {
      case 'editCharacter':
        return <CharacterDialog profile={profile} onSubmit={spellbook.updateActiveDetails} onClose={closeDialog} />
      case 'metamagic':
        return <MetamagicDialog profile={profile} spellbook={spellbook} onClose={closeDialog} />
      case 'confirmDelete':
        return (
          <ConfirmDialog
            title={text.deleteConfirmTitle(profile.name)}
            message={text.deleteConfirmMessage}
            confirmLabel={text.delete}
            onConfirm={spellbook.deleteActive}
            onClose={closeDialog}
          />
        )
      case 'confirmReset':
        return (
          <ConfirmDialog
            title={text.resetConfirmTitle(profile.name)}
            message={text.resetConfirmMessage}
            confirmLabel={text.reset}
            onConfirm={spellbook.resetActive}
            onClose={closeDialog}
          />
        )
      case 'confirmRest':
        return (
          <ConfirmDialog
            title={text.restConfirmTitle(profile.name)}
            message={text.restConfirmMessage}
            confirmLabel={text.rest}
            onConfirm={spellbook.restActive}
            onClose={closeDialog}
          />
        )
      case 'prepare': {
        const entry = findBookEntry(dialog.bookEntryId)
        return entry ? (
          <PrepareDialog
            entry={entry}
            profile={profile}
            knownMetamagic={knownMetamagic}
            onSubmit={(metamagic) => spellbook.prepare(entry.id, metamagic)}
            onManageMetamagic={manageMetamagic}
            onClose={closeDialog}
          />
        ) : null
      }
      case 'castWithMetamagic': {
        const entry = findBookEntry(dialog.bookEntryId)
        return entry ? (
          <CastMetamagicDialog
            entry={entry}
            profile={profile}
            knownMetamagic={knownMetamagic}
            onCast={(slotLevel, metamagic) => spellbook.castFromBook(entry.id, slotLevel, metamagic)}
            onManageMetamagic={manageMetamagic}
            onClose={closeDialog}
          />
        ) : null
      }
    }
  }

  return (
    <>
      {dialogs.map((dialog, index) => (
        <Fragment key={`${dialog.kind}-${index}`}>{renderDialog(dialog)}</Fragment>
      ))}
    </>
  )
}
