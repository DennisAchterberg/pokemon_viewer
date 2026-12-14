const SPRITE_ROOT = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'

interface SpriteSet {
  label: string
  /** Highest dex number the set covers. */
  maxId: number
  folder: string
  /** False for high-resolution art, which must be scaled smoothly. */
  pixelArt: boolean
}

export const SPRITE_SETS = {
  'red-blue': set('Red / Blue (Gen 1)', 151, 'versions/generation-i/red-blue/transparent'),
  crystal: set('Crystal (Gen 2)', 251, 'versions/generation-ii/crystal/transparent'),
  'ruby-sapphire': set('Ruby / Sapphire (Gen 3)', 386, 'versions/generation-iii/ruby-sapphire'),
  emerald: set('Emerald (Gen 3)', 386, 'versions/generation-iii/emerald'),
  'firered-leafgreen': set('FireRed / LeafGreen (Gen 3)', 386, 'versions/generation-iii/firered-leafgreen'),
  platinum: set('Platinum (Gen 4)', 493, 'versions/generation-iv/platinum'),
  'black-white': set('Black / White (Gen 5)', 649, 'versions/generation-v/black-white'),
  'official-artwork': set('Official artwork', Infinity, 'other/official-artwork', false),
  home: set('Pokémon HOME (3D)', Infinity, 'other/home', false),
}

export type SpriteSetId = keyof typeof SPRITE_SETS

function set(label: string, maxId: number, folder: string, pixelArt = true): SpriteSet {
  return { label, maxId, folder, pixelArt }
}

/** Used when the chosen set does not cover a Pokémon: Gen 3 first, then newer. */
const FALLBACK_ORDER: SpriteSetId[] = ['emerald', 'platinum', 'black-white']

/** Image for a dex number, from the preferred set if it covers that Pokémon. */
export function getSprite(id: number, preferred: SpriteSetId): { src: string; pixelArt: boolean } {
  const match = [preferred, ...FALLBACK_ORDER]
    .map((setId) => SPRITE_SETS[setId])
    .find((candidate) => id <= candidate.maxId)
  // Newest Pokémon are in none of the game sets, only in the default folder.
  const folder = match ? `${match.folder}/` : ''
  return { src: `${SPRITE_ROOT}/${folder}${id}.png`, pixelArt: match?.pixelArt ?? true }
}
