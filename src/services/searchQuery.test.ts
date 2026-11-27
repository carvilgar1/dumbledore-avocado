import { describe, expect, it } from 'vitest'
import { parseSearchQuery, removeQueryToken, upsertQueryToken } from './searchQuery'

describe('parseSearchQuery', () => {
  it('parses the canonical tokens', () => {
    expect(parseSearchQuery('school=evocation class=Wizard level=3 source=SRD')).toEqual({
      source: 'SRD',
      school: 'evocation',
      className: 'Wizard',
      level: 3,
      freeText: '',
    })
  })

  it('accepts the Spanish token aliases (clase, nivel, escuela, fuente)', () => {
    expect(parseSearchQuery('escuela=Evocación clase=mago nivel=3 fuente=SRD')).toEqual({
      source: 'SRD',
      school: 'evocation',
      className: 'Wizard',
      level: 3,
      freeText: '',
    })
  })

  it('resolves class and domain aliases to canonical ids', () => {
    expect(parseSearchQuery('class=wiz').className).toBe('Wizard')
    expect(parseSearchQuery('class=mago').className).toBe('Wizard')
    expect(parseSearchQuery('class=hcr').className).toBe('Sorcerer')
    expect(parseSearchQuery('class=hechicero').className).toBe('Sorcerer')
    expect(parseSearchQuery('class=fuego').className).toBe('Fire')
    expect(parseSearchQuery('class=Agua').className).toBe('Water')
  })

  it('keeps unknown class tokens instead of silently dropping them', () => {
    expect(parseSearchQuery('class=guerrero').className).toBe('guerrero')
  })

  it('normalises school names in both languages to the canonical key', () => {
    expect(parseSearchQuery('school=Evocación').school).toBe('evocation')
    expect(parseSearchQuery('school=evocation').school).toBe('evocation')
  })

  it('keeps school values with descriptors or symbols intact', () => {
    expect(parseSearchQuery('school="Illusion (Phantasm)"').school).toBe('Illusion (Phantasm)')
    expect(parseSearchQuery('escuela="Rare Magic"').school).toBe('Rare Magic')
  })

  it('treats unknown tokens and plain words as free text', () => {
    expect(parseSearchQuery('foo=bar bola de fuego')).toEqual({
      source: null,
      school: null,
      className: null,
      level: null,
      freeText: 'foo=bar bola de fuego',
    })
    expect(parseSearchQuery('class=mago level=3 bola').freeText).toBe('bola')
  })

  it('ignores a non-numeric level', () => {
    expect(parseSearchQuery('level=abc').level).toBeNull()
  })
})

describe('query token editing', () => {
  it('removes a token typed with a Spanish alias', () => {
    expect(removeQueryToken('clase=mago bola', 'class')).toBe('bola')
    expect(removeQueryToken('escuela=evocation level=3', 'school')).toBe('level=3')
    expect(removeQueryToken('nivel=3', 'level')).toBe('')
  })

  it('rewrites filters with the canonical key', () => {
    expect(upsertQueryToken('clase=mago level=3', 'class', 'Wizard')).toBe('level=3 class=Wizard')
    expect(upsertQueryToken('class=Sorcerer', 'class', 'Wizard')).toBe('class=Wizard')
  })

  it('round-trips a canonical filter and its Spanish alias the same way', () => {
    const canonical = upsertQueryToken('', 'class', 'Wizard')
    expect(canonical).toBe('class=Wizard')
    expect(parseSearchQuery(canonical).className).toBe(parseSearchQuery('clase=mago').className)
  })
})
