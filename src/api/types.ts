/** Minimal PokéAPI response shapes: only the fields the app reads. */

export interface NamedResource {
  name: string
  url: string
}

export interface ResourceList {
  results: NamedResource[]
}

export interface Pokemon {
  id: number
  height: number // decimetres
  weight: number // hectograms
  types: { slot: number; type: NamedResource }[]
  stats: { base_stat: number; stat: NamedResource }[]
  abilities: { is_hidden: boolean; ability: NamedResource }[]
  cries: { latest: string | null; legacy: string | null }
}

export interface FlavorTextEntry {
  flavor_text: string
  language: NamedResource
  version: NamedResource
}

export interface Species {
  id: number
  names: { name: string; language: NamedResource }[]
  genera: { genus: string; language: NamedResource }[]
  flavor_text_entries: FlavorTextEntry[]
  evolution_chain: { url: string } | null
}

export interface EvolutionDetail {
  trigger: NamedResource | null
  min_level: number | null
  min_happiness: number | null
  item: NamedResource | null
  held_item: NamedResource | null
  time_of_day: string
  region?: NamedResource | null
  required_pokemon_form?: NamedResource | null
  evolved_pokemon_form?: NamedResource | null
  gender?: number | null // 1 = female, 2 = male
  location?: NamedResource | null
  near_special_rock?: boolean
  known_move?: NamedResource | null
  known_move_type?: NamedResource | null
  min_beauty?: number | null
  min_affection?: number | null
  relative_physical_stats?: number | null // sign of Attack minus Defense
  needs_overworld_rain?: boolean
  party_species?: NamedResource | null
  party_type?: NamedResource | null
  trade_species?: NamedResource | null
  turn_upside_down?: boolean
  used_move?: NamedResource | null
  min_move_count?: number | null
  min_steps?: number | null
  min_damage_taken?: number | null
}

export interface ChainLink {
  species: NamedResource
  evolution_details: EvolutionDetail[]
  evolves_to: ChainLink[]
}

export interface EvolutionChain {
  chain: ChainLink
}

export interface LocationEncounter {
  location_area: NamedResource
  version_details: {
    version: NamedResource
    encounter_details: {
      method: NamedResource
      min_level: number
      max_level: number
    }[]
  }[]
}

export interface TypeResponse {
  pokemon: { pokemon: NamedResource }[]
}
