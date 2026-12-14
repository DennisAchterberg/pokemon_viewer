import type { FlavorTextEntry } from '../api/types.ts'

/** Slugs whose display name is not just "words in title case". */
const NAME_OVERRIDES: Record<string, string> = {
  'nidoran-f': 'Nidoran♀',
  'nidoran-m': 'Nidoran♂',
  'mr-mime': 'Mr. Mime',
  'mr-rime': 'Mr. Rime',
  'mime-jr': 'Mime Jr.',
  farfetchd: 'Farfetch’d',
  sirfetchd: 'Sirfetch’d',
  flabebe: 'Flabébé',
  'type-null': 'Type: Null',
  'ho-oh': 'Ho-Oh',
  'porygon-z': 'Porygon-Z',
  'jangmo-o': 'Jangmo-o',
  'hakamo-o': 'Hakamo-o',
  'kommo-o': 'Kommo-o',
  'wo-chien': 'Wo-Chien',
  'chien-pao': 'Chien-Pao',
  'ting-lu': 'Ting-Lu',
  'chi-yu': 'Chi-Yu',
}

/** "solar-power" -> "Solar Power". */
export function titleCase(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ')
}

export const formatName = (slug: string): string => NAME_OVERRIDES[slug] ?? titleCase(slug)

export const formatDexNumber = (id: number): string => `No.${String(id).padStart(3, '0')}`

export const formatHeight = (decimetres: number): string => `${(decimetres / 10).toFixed(1)} m`

export const formatWeight = (hectograms: number): string => `${(hectograms / 10).toFixed(1)} kg`

/** Versions whose Pokédex text is preferred, to match the Gen-3 look. */
const PREFERRED_VERSIONS = ['emerald', 'ruby', 'sapphire', 'firered', 'leafgreen']

/** Pick one English Pokédex text and remove the games' hard line breaks. */
export function pickFlavorText(entries: FlavorTextEntry[]): string | null {
  const english = entries.filter((entry) => entry.language.name === 'en')
  const preferred = PREFERRED_VERSIONS.map((version) =>
    english.find((entry) => entry.version.name === version),
  ).find(Boolean)
  const entry = preferred ?? english.at(-1)
  if (!entry) return null
  return entry.flavor_text
    .replace(/­\s*/g, '') // soft hyphen: the word continues on the next line
    .replace(/\s+/g, ' ')
    .trim()
}
