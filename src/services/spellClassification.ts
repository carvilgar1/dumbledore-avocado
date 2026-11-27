import { findClassOrDomainId } from '../constants/taxonomy'
import { asText } from '../utils/text'

// Class and domain tokens resolve to the canonical ids used by the dataset and by saved
// characters, so `class=wiz`, `class=Wizard`, `class=mago` and `class=hcr` are the same
// filter no matter which locale is displayed or which dataset is loaded.
export function normalizeClassQuery(raw: string): string | null {
  const value = asText(raw)
  if (!value) {
    return null
  }
  // Unknown tokens are kept as typed: the filter simply matches nothing instead of
  // silently dropping the user's constraint.
  return findClassOrDomainId(value) ?? value
}
