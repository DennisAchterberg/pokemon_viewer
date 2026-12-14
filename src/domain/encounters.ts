import type { LocationEncounter } from '../api/types.ts'
import { titleCase } from './format.ts'

export interface LocationSummary {
  location: string
  methods: string[]
  minLevel: number
  maxLevel: number
}

export interface GameEncounters {
  version: string
  locations: LocationSummary[]
}

/** Display order: the Gen-3 games first, then by release. Unknown versions go last. */
const VERSION_ORDER = [
  'ruby', 'sapphire', 'emerald', 'firered', 'leafgreen',
  'red', 'blue', 'yellow', 'gold', 'silver', 'crystal',
  'diamond', 'pearl', 'platinum', 'heartgold', 'soulsilver',
  'black', 'white', 'black-2', 'white-2', 'x', 'y', 'omega-ruby', 'alpha-sapphire',
  'sun', 'moon', 'ultra-sun', 'ultra-moon', 'lets-go-pikachu', 'lets-go-eevee',
  'sword', 'shield',
]

const rank = (version: string) => {
  const index = VERSION_ORDER.indexOf(version)
  return index === -1 ? VERSION_ORDER.length : index
}

/** Turn the API's location-first data into a game-first summary. */
export function groupEncounters(encounters: LocationEncounter[]): GameEncounters[] {
  const byVersion = new Map<string, LocationSummary[]>()
  for (const { location_area, version_details } of encounters) {
    for (const { version, encounter_details } of version_details) {
      if (encounter_details.length === 0) continue
      const locations = byVersion.get(version.name) ?? []
      locations.push({
        location: titleCase(location_area.name.replace(/-area$/, '')),
        methods: [...new Set(encounter_details.map((detail) => titleCase(detail.method.name)))],
        minLevel: Math.min(...encounter_details.map((detail) => detail.min_level)),
        maxLevel: Math.max(...encounter_details.map((detail) => detail.max_level)),
      })
      byVersion.set(version.name, locations)
    }
  }
  return [...byVersion]
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([version, locations]) => ({ version, locations }))
}
