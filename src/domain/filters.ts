import { GENERATIONS } from './dex.ts'

export interface DexEntry {
  id: number
  name: string
}

export interface Filters {
  query: string
  generation: number | null
  /** One id set per selected type; an entry must be in all of them. */
  typeSets: ReadonlySet<number>[]
}

const normalize = (text: string) =>
  text.normalize('NFD').toLowerCase().replace(/[^a-z0-9♀♂]/g, '')

function matchesQuery(entry: DexEntry, query: string): boolean {
  const trimmed = query.trim()
  if (!trimmed) return true
  const number = /^#?(\d+)$/.exec(trimmed)?.[1]
  if (number) {
    return entry.id === Number(number) || String(entry.id).padStart(3, '0').startsWith(number)
  }
  const needle = normalize(trimmed)
  // Punctuation-only input matches nothing instead of everything.
  return needle !== '' && normalize(entry.name).includes(needle)
}

export function filterPokemon(entries: DexEntry[], filters: Filters): DexEntry[] {
  const range = GENERATIONS.find((generation) => generation.id === filters.generation)
  return entries.filter(
    (entry) =>
      (!range || (entry.id >= range.first && entry.id <= range.last)) &&
      filters.typeSets.every((ids) => ids.has(entry.id)) &&
      matchesQuery(entry, filters.query),
  )
}
