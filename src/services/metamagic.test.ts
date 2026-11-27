import { describe, expect, it } from 'vitest'
import { en } from '../i18n/en'
import { es } from '../i18n/es'
import { makeProfile } from '../test/factories'
import type { MetamagicOption } from '../types/spellbook'
import {
  addCustomMetamagic,
  applyMetamagic,
  metamagicCost,
  metamagicLabel,
  normalizeAppliedMetamagic,
  removeCustomMetamagic,
  toggleKnownMetamagic,
} from './metamagic'

const option = (overrides: Partial<MetamagicOption> = {}): MetamagicOption => ({
  id: 'empower',
  name: 'Empower Spell',
  description: '',
  levelCost: 2,
  isVariable: false,
  ...overrides,
})

describe('metamagic costs', () => {
  it('sums the level cost of the applied feats', () => {
    expect(metamagicCost([])).toBe(0)
    expect(
      metamagicCost([
        { featId: 'empower', name: '', levelCost: 2 },
        { featId: 'quicken', name: '', levelCost: 4 },
      ]),
    ).toBe(6)
  })

  it('costs the same regardless of the locale', () => {
    const applied = [{ featId: 'heighten', name: '', levelCost: 3 }]
    expect(metamagicCost(applied)).toBe(3)
  })
})

describe('normalizeAppliedMetamagic', () => {
  it('drops malformed entries and floors the cost', () => {
    expect(
      normalizeAppliedMetamagic([
        { featId: '', levelCost: 1 },
        { featId: 'bad', levelCost: -1 },
        null,
        { featId: 'empower', levelCost: '2.9', name: 'Potenciar' },
      ]),
    ).toEqual([{ featId: 'empower', name: 'Potenciar', levelCost: 2 }])
  })

  it('returns an empty list for non-arrays', () => {
    expect(normalizeAppliedMetamagic(undefined)).toEqual([])
    expect(normalizeAppliedMetamagic({ featId: 'empower' })).toEqual([])
  })
})

describe('known metamagic', () => {
  it('toggles a feat on and off', () => {
    const profile = makeProfile()
    const withFeat = toggleKnownMetamagic(profile, 'empower')
    expect(withFeat.metamagicFeatIds).toEqual(['empower'])
    expect(toggleKnownMetamagic(withFeat, 'empower').metamagicFeatIds).toEqual([])
  })

  it('adds and removes custom feats', () => {
    const profile = addCustomMetamagic(makeProfile(), '  Mi dote  ', 2.8)
    expect(profile.customMetamagic).toHaveLength(1)
    expect(profile.customMetamagic[0]).toMatchObject({ name: 'Mi dote', levelCost: 2 })

    const removed = removeCustomMetamagic(profile, profile.customMetamagic[0].id)
    expect(removed.customMetamagic).toEqual([])
  })

  it('ignores an empty custom feat name', () => {
    const profile = makeProfile()
    expect(addCustomMetamagic(profile, '   ', 1)).toBe(profile)
  })

  it('builds an applied feat, blanking the name for SRD feats', () => {
    expect(applyMetamagic(option())).toEqual({ featId: 'empower', name: '', levelCost: 2 })
    expect(applyMetamagic(option({ id: 'custom-1', name: 'Dote propia' }))).toEqual({
      featId: 'custom-1',
      name: 'Dote propia',
      levelCost: 2,
    })
  })
})

describe('metamagic labels', () => {
  it('uses the SRD name in the requested language', () => {
    const applied = { featId: 'empower' as const, name: '', levelCost: 2 }
    expect(metamagicLabel(applied, es)).toBe(es.metamagic.empower.name)
    expect(metamagicLabel(applied, en)).toBe(en.metamagic.empower.name)
  })

  it('shows the resulting slot level for heighten', () => {
    const heighten = { featId: 'heighten' as const, name: '', levelCost: 2 }
    expect(metamagicLabel(heighten, es, 3)).toBe(`${es.metamagic.heighten.name} (${es.levelOption(5)})`)
    expect(metamagicLabel(heighten, en)).toBe(`${en.metamagic.heighten.name} +2`)
  })

  it('falls back to the stored name for custom feats', () => {
    expect(metamagicLabel({ featId: 'custom-1', name: 'Mi dote', levelCost: 1 }, es)).toBe('Mi dote')
  })
})
