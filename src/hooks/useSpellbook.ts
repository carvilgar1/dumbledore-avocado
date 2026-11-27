import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { addCustomMetamagic, metamagicCost, removeCustomMetamagic, toggleKnownMetamagic } from '../services/metamagic'
import {
  addToBook,
  castFromBook,
  castPrepared,
  isInBook,
  prepareFromBook,
  removeFromBook,
  unprepareOneCopy,
  validatePreparation,
} from '../services/spellbookActions'
import {
  adjustSlotsPerDay,
  createProfile,
  duplicateProfile,
  resetProfile,
  restProfile,
  updateProfileDetails,
} from '../services/spellbookProfile'
import { migrateStoreAliases } from '../services/spellbookMigration'
import { downloadProfiles, loadStore, mergeStores, readStoreFromFile, saveStore } from '../services/spellbookStore'
import type { SpellViewModel } from '../types/spell'
import type { AppliedMetamagic, CastingMode, ProfileDetails, SpellbookProfile, SpellbookStore } from '../types/spellbook'
import type { Notify } from '../types/ui'

export function useSpellbook(notify: Notify, spellAliases: ReadonlyMap<string, string>) {
  const { text } = useI18n()
  const [rawStore, setStore] = useState<SpellbookStore>(() => loadStore(text.characterDefaultName))

  // Books saved with Spanish slugs are rewritten as soon as the alias map is available;
  // the migrated store is what the UI reads and what gets persisted.
  const store = useMemo(() => migrateStoreAliases(rawStore, spellAliases), [rawStore, spellAliases])

  useEffect(() => {
    saveStore(store)
  }, [store])

  const activeProfile = useMemo(
    () => store.profiles.find((profile) => profile.id === store.activeProfileId) ?? store.profiles[0] ?? null,
    [store],
  )

  // Browsing another character never changes the active session; it is shown read-only.
  const [viewedProfileId, setViewedProfileId] = useState<string | null>(null)
  const viewedProfile = store.profiles.find((profile) => profile.id === viewedProfileId) ?? activeProfile

  const updateActive = (update: (profile: SpellbookProfile) => SpellbookProfile) => {
    if (!activeProfile) {
      return
    }
    setStore((current) => ({
      ...current,
      profiles: current.profiles.map((profile) => (profile.id === activeProfile.id ? update(profile) : profile)),
    }))
  }

  const addProfile = (profile: SpellbookProfile) => {
    setStore((current) => ({ activeProfileId: profile.id, profiles: [...current.profiles, profile] }))
    setViewedProfileId(null)
  }

  const findBookEntry = (bookEntryId: string) => activeProfile?.bookSpells.find((entry) => entry.id === bookEntryId)

  const removeProfiles = (profileIds: string[]) => {
    setStore((current) => {
      const profiles = current.profiles.filter((profile) => !profileIds.includes(profile.id))
      const activeProfileId = profiles.some((profile) => profile.id === current.activeProfileId)
        ? current.activeProfileId
        : (profiles[0]?.id ?? null)
      return { activeProfileId, profiles }
    })
    setViewedProfileId(null)
  }

  return {
    store,
    activeProfile,
    viewedProfile,
    isViewingOther: viewedProfile != null && viewedProfile.id !== activeProfile?.id,

    viewProfile: (profileId: string) => setViewedProfileId(profileId === activeProfile?.id ? null : profileId),

    viewProfileAt: (index: number) => {
      const profile = store.profiles[index]
      if (profile) {
        setViewedProfileId(profile.id === activeProfile?.id ? null : profile.id)
      }
    },

    pinProfile: (profileId: string) => {
      const profile = store.profiles.find((item) => item.id === profileId)
      if (profile) {
        setStore((current) => ({ ...current, activeProfileId: profileId }))
        setViewedProfileId(null)
        notify(text.pinnedToast(profile.name))
      }
    },

    createProfile: (details: ProfileDetails, mode: CastingMode) => {
      const name = details.name.trim() || text.characterDefaultName(store.profiles.length + 1)
      addProfile(createProfile(name, mode === 'prepared', details.className, details.characterLevel))
      notify(text.characterCreatedToast(name))
    },

    updateActiveDetails: (details: ProfileDetails) => updateActive((profile) => updateProfileDetails(profile, details)),

    duplicateActive: () => {
      if (activeProfile) {
        const name = text.duplicateName(activeProfile.name)
        addProfile(duplicateProfile(activeProfile, name))
        notify(text.characterDuplicatedToast(name))
      }
    },

    deleteActive: () => {
      if (activeProfile) {
        removeProfiles([activeProfile.id])
        notify(text.characterDeletedToast(activeProfile.name))
      }
    },

    deleteProfiles: (profileIds: string[]) => {
      removeProfiles(profileIds)
      notify(text.charactersDeletedToast(profileIds.length))
    },

    restActive: () => {
      updateActive(restProfile)
      notify(text.restToast)
    },

    resetActive: () => {
      updateActive(resetProfile)
      notify(text.resetToast)
    },

    adjustSlots: (level: number, delta: number) => updateActive((profile) => adjustSlotsPerDay(profile, level, delta)),

    learn: (spell: SpellViewModel, level: number) => {
      if (!activeProfile || isInBook(activeProfile, spell.id)) {
        return
      }
      updateActive((profile) => addToBook(profile, spell, level))
      notify(text.addedToBookToast(spell.name, level))
    },

    forget: (bookEntryId: string) => {
      const entry = findBookEntry(bookEntryId)
      if (entry) {
        updateActive((profile) => removeFromBook(profile, bookEntryId))
        notify(text.forgottenToast(entry.name))
      }
    },

    prepare: (bookEntryId: string, metamagic: AppliedMetamagic[]): boolean => {
      const entry = findBookEntry(bookEntryId)
      if (!activeProfile || !entry) {
        return false
      }

      const slotLevel = entry.level + metamagicCost(metamagic)
      const error = validatePreparation(activeProfile, entry.level, metamagic)
      if (error) {
        notify(error === 'noSlots' ? text.slotsError(slotLevel) : text.levelTooHighError, 'error')
        return false
      }

      updateActive((profile) => prepareFromBook(profile, entry, metamagic))
      notify(text.preparedToast(entry.name, slotLevel))
      return true
    },

    unprepareOne: (bookEntryId: string) => updateActive((profile) => unprepareOneCopy(profile, bookEntryId)),

    castPrepared: (preparedId: string) => {
      const prepared = activeProfile?.preparedSpells.find((entry) => entry.id === preparedId)
      if (prepared) {
        updateActive((profile) => castPrepared(profile, preparedId))
        notify(text.castToast(prepared.name, prepared.level))
      }
    },

    castFromBook: (bookEntryId: string, slotLevel: number, metamagic: AppliedMetamagic[] = []) => {
      const entry = findBookEntry(bookEntryId)
      if (entry) {
        updateActive((profile) => castFromBook(profile, bookEntryId, slotLevel, metamagic))
        notify(text.castToast(entry.name, slotLevel))
      }
    },

    toggleMetamagic: (featId: string) => updateActive((profile) => toggleKnownMetamagic(profile, featId)),
    addCustomMetamagic: (name: string, levelCost: number) =>
      updateActive((profile) => addCustomMetamagic(profile, name, levelCost)),
    removeCustomMetamagic: (featId: string) => updateActive((profile) => removeCustomMetamagic(profile, featId)),

    exportAll: () => {
      downloadProfiles(store.profiles, store.activeProfileId, 'spellbook-characters')
      notify(text.exportedToast)
    },

    exportActive: () => {
      if (activeProfile) {
        downloadProfiles([activeProfile], activeProfile.id, activeProfile.name)
        notify(text.exportedToast)
      }
    },

    exportProfiles: (profileIds: string[]) => {
      const profiles = store.profiles.filter((profile) => profileIds.includes(profile.id))
      if (profiles.length > 0) {
        const fileName = profiles.length === 1 ? profiles[0].name : 'spellbook-characters'
        const activeId = profileIds.includes(store.activeProfileId ?? '') ? store.activeProfileId : profiles[0].id
        downloadProfiles(profiles, activeId, fileName)
        notify(text.exportedToast)
      }
    },

    importFile: async (file: File) => {
      try {
        const imported = migrateStoreAliases(await readStoreFromFile(file, text), spellAliases)
        setStore((current) => mergeStores(current, imported))
        notify(text.importedToast(imported.profiles.length))
      } catch (error) {
        notify(text.importError(error instanceof Error ? error.message : String(error)), 'error')
      }
    },
  }
}

export type Spellbook = ReturnType<typeof useSpellbook>
