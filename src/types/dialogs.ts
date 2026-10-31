export type SpellbookDialog =
  | { kind: 'createCharacter' }
  | { kind: 'editCharacter' }
  | { kind: 'metamagic' }
  | { kind: 'confirmDelete' }
  | { kind: 'confirmDeleteMany'; profileIds: string[] }
  | { kind: 'confirmReset' }
  | { kind: 'confirmRest' }
  | { kind: 'prepare'; bookEntryId: string }
  | { kind: 'castWithMetamagic'; bookEntryId: string }

export type OpenDialog = (dialog: SpellbookDialog) => void
