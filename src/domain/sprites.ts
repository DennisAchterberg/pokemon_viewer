const SPRITE_ROOT = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'

/**
 * Sprite URL for a dex number: Gen-3 (Emerald) where it exists, otherwise the
 * closest pixel-art set that covers the Pokémon.
 */
export function getSpriteUrl(id: number): string {
  if (id <= 386) return `${SPRITE_ROOT}/versions/generation-iii/emerald/${id}.png`
  if (id <= 493) return `${SPRITE_ROOT}/versions/generation-iv/platinum/${id}.png`
  if (id <= 649) return `${SPRITE_ROOT}/versions/generation-v/black-white/${id}.png`
  return `${SPRITE_ROOT}/${id}.png`
}
