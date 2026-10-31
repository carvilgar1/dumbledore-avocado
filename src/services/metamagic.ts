import { SRD_METAMAGIC, SRD_METAMAGIC_IDS } from '../constants/metamagic'
import type { UiText } from '../i18n'
import type { AppliedMetamagic, MetamagicOption, SpellbookProfile } from '../types/spellbook'
import { makeClientId } from '../utils/id'
import { asText, isPlainObject } from '../utils/text'

export function isSrdMetamagic(featId: string): featId is (typeof SRD_METAMAGIC)[number]['id'] {
  return SRD_METAMAGIC_IDS.includes(featId)
}

export function getMetamagicCatalog(text: UiText): MetamagicOption[] {
  return SRD_METAMAGIC.map((feat) => ({ ...feat, ...text.metamagic[feat.id] }))
}

export function getKnownMetamagic(profile: SpellbookProfile, text: UiText): MetamagicOption[] {
  const srd = getMetamagicCatalog(text).filter((feat) => profile.metamagicFeatIds.includes(feat.id))
  const custom = profile.customMetamagic.map((feat) => ({
    ...feat,
    description: text.customMetamagicDescription,
    isVariable: false,
  }))
  return [...srd, ...custom]
}

export function metamagicLabel(applied: AppliedMetamagic, text: UiText, baseLevel?: number): string {
  const name = isSrdMetamagic(applied.featId) ? text.metamagic[applied.featId].name : applied.name || applied.featId
  if (applied.featId !== 'heighten') {
    return name
  }
  return baseLevel != null ? `${name} (${text.levelOption(baseLevel + applied.levelCost)})` : `${name} +${applied.levelCost}`
}

export function metamagicCost(applied: AppliedMetamagic[]): number {
  return applied.reduce((total, feat) => total + feat.levelCost, 0)
}

export function applyMetamagic(option: MetamagicOption, levelCost = option.levelCost): AppliedMetamagic {
  return { featId: option.id, name: isSrdMetamagic(option.id) ? '' : option.name, levelCost }
}

export function normalizeAppliedMetamagic(raw: unknown): AppliedMetamagic[] {
  if (!Array.isArray(raw)) {
    return []
  }

  return raw.filter(isPlainObject).flatMap((item) => {
    const featId = asText(item.featId)
    const levelCost = Number(item.levelCost)
    return featId && Number.isFinite(levelCost) && levelCost >= 0
      ? [{ featId, name: asText(item.name), levelCost: Math.floor(levelCost) }]
      : []
  })
}

export function toggleKnownMetamagic(profile: SpellbookProfile, featId: string): SpellbookProfile {
  const known = profile.metamagicFeatIds.includes(featId)
  return {
    ...profile,
    metamagicFeatIds: known
      ? profile.metamagicFeatIds.filter((id) => id !== featId)
      : [...profile.metamagicFeatIds, featId],
  }
}

export function addCustomMetamagic(profile: SpellbookProfile, name: string, levelCost: number): SpellbookProfile {
  const feat = { id: makeClientId('metamagic'), name: name.trim(), levelCost: Math.max(0, Math.floor(levelCost)) }
  return feat.name ? { ...profile, customMetamagic: [...profile.customMetamagic, feat] } : profile
}

export function removeCustomMetamagic(profile: SpellbookProfile, featId: string): SpellbookProfile {
  return { ...profile, customMetamagic: profile.customMetamagic.filter((feat) => feat.id !== featId) }
}
