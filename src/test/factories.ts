import { createProfile } from '../services/spellbookProfile'
import type { SpellViewModel } from '../types/spell'
import type { SpellbookProfile } from '../types/spellbook'

// Minimal, explicit spell fixtures: tests only care about the functional fields the
// filters read (ids, levels, school key, source, folded search text).
export function makeSpell(overrides: Partial<SpellViewModel> = {}): SpellViewModel {
  return {
    id: 'test-spell',
    name: 'Test Spell',
    summary: '',
    summarySegments: [],
    school: 'Evocation',
    schoolKey: 'evocation',
    subschool: '',
    descriptors: [],
    source: 'SRD',
    classLevels: [],
    domains: [],
    levelTags: [],
    components: [],
    stats: [],
    content: [],
    refs: [],
    searchKeys: '',
    ...overrides,
  }
}

export function makeProfile(overrides: Partial<SpellbookProfile> = {}): SpellbookProfile {
  return { ...createProfile('Test Hero', false, 'Wizard', 5), ...overrides }
}

export function withSlots(profile: SpellbookProfile, slots: Record<number, number>): SpellbookProfile {
  const slotsPerDay = { ...profile.slotsPerDay }
  for (const [level, value] of Object.entries(slots)) {
    slotsPerDay[level] = value
  }
  return { ...profile, slotsPerDay }
}
