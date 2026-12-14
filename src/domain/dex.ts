/** Highest National Dex number the app shows. Raise when new species are released. */
export const MAX_DEX_ID = 1025

export const TYPE_NAMES = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground',
  'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
] as const

/** National Dex ranges per generation. Fixed history, so no API call is needed. */
export const GENERATIONS = [
  { id: 1, first: 1, last: 151 },
  { id: 2, first: 152, last: 251 },
  { id: 3, first: 252, last: 386 },
  { id: 4, first: 387, last: 493 },
  { id: 5, first: 494, last: 649 },
  { id: 6, first: 650, last: 721 },
  { id: 7, first: 722, last: 809 },
  { id: 8, first: 810, last: 905 },
  { id: 9, first: 906, last: MAX_DEX_ID },
]

/** Parse a route parameter into a valid dex number, or null. */
export function parseDexId(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value)) return null
  const id = Number(value)
  return id >= 1 && id <= MAX_DEX_ID ? id : null
}

/** Extract the trailing numeric id from a PokéAPI resource URL. */
export function idFromUrl(url: string): number | null {
  const match = /\/(\d+)\/?$/.exec(url)
  return match ? Number(match[1]) : null
}
