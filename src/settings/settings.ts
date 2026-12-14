import { SPRITE_SETS, type SpriteSetId } from '../domain/sprites.ts'

export const THEMES = {
  'classic-red': { label: 'Classic Red', browserColor: '#e03855' },
  'rival-blue': { label: 'Rival Blue', browserColor: '#4a7fc4' },
  'emerald-green': { label: 'Emerald Green', browserColor: '#3e9a72' },
  'umbreon-dark': { label: 'Umbreon Dark', browserColor: '#22232b' },
  'leafeon-everforest': { label: 'Leafeon Everforest', browserColor: '#4f5b58' },
}

export type ThemeId = keyof typeof THEMES

export interface Settings {
  theme: ThemeId
  spriteSet: SpriteSetId
}

export const DEFAULT_SETTINGS: Settings = { theme: 'classic-red', spriteSet: 'emerald' }

const STORAGE_KEY = 'pokedex-settings'

/** Stored data may be old, edited or corrupt, so every field is checked. */
export function parseSettings(raw: string | null): Settings {
  let data: Partial<Record<keyof Settings, unknown>> = {}
  try {
    data = JSON.parse(raw ?? '{}') ?? {}
  } catch {
    console.warn('Ignoring unreadable settings.')
  }
  const { theme, spriteSet } = data
  return {
    theme:
      typeof theme === 'string' && Object.hasOwn(THEMES, theme)
        ? (theme as ThemeId)
        : DEFAULT_SETTINGS.theme,
    spriteSet:
      typeof spriteSet === 'string' && Object.hasOwn(SPRITE_SETS, spriteSet)
        ? (spriteSet as SpriteSetId)
        : DEFAULT_SETTINGS.spriteSet,
  }
}

/** Read the stored settings. Storage can throw, e.g. with strict privacy settings. */
export function loadSettings(): Settings {
  try {
    return parseSettings(localStorage.getItem(STORAGE_KEY))
  } catch (error) {
    console.warn('Settings cannot be read.', error)
    return DEFAULT_SETTINGS
  }
}

/** Store the settings; a blocked or full storage is logged, not thrown. */
export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch (error) {
    console.warn('Settings cannot be saved.', error)
  }
}
