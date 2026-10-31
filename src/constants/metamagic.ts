export type SrdMetamagicId =
  | 'empower'
  | 'enlarge'
  | 'extend'
  | 'heighten'
  | 'maximize'
  | 'quicken'
  | 'silent'
  | 'still'
  | 'widen'

export type SrdMetamagicFeat = {
  id: SrdMetamagicId
  levelCost: number
  isVariable: boolean
}

export const SRD_METAMAGIC: readonly SrdMetamagicFeat[] = [
  { id: 'empower', levelCost: 2, isVariable: false },
  { id: 'enlarge', levelCost: 1, isVariable: false },
  { id: 'extend', levelCost: 1, isVariable: false },
  { id: 'heighten', levelCost: 1, isVariable: true },
  { id: 'maximize', levelCost: 3, isVariable: false },
  { id: 'quicken', levelCost: 4, isVariable: false },
  { id: 'silent', levelCost: 1, isVariable: false },
  { id: 'still', levelCost: 1, isVariable: false },
  { id: 'widen', levelCost: 3, isVariable: false },
]

export const SRD_METAMAGIC_IDS = SRD_METAMAGIC.map((feat) => feat.id) as readonly string[]
