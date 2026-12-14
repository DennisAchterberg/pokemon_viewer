import type { ChainLink, EvolutionDetail } from '../api/types.ts'
import { idFromUrl } from './dex.ts'
import { formatName, titleCase } from './format.ts'

export interface Evolution {
  id: number
  name: string
  /** How to reach this form; null for the first stage. */
  condition: string | null
}

/** The main requirement: level, item, trade, friendship and so on. */
function describeTrigger(detail: EvolutionDetail): string {
  const trigger = detail.trigger?.name
  if (detail.min_level !== null) return `Lv. ${detail.min_level}`
  if (detail.item) return `Use ${titleCase(detail.item.name)}`
  if (trigger === 'trade') return 'Trade'
  if (detail.min_happiness !== null) return 'High friendship'
  if (detail.min_affection) return 'High affection'
  // The extra requirement already says it all.
  if (detail.used_move || detail.min_damage_taken) return ''
  if (trigger === 'level-up') return 'Level up'
  return trigger ? titleCase(trigger) : ''
}

const STAT_CONDITIONS: Record<number, string> = {
  [-1]: '(Attack < Defense)',
  0: '(Attack = Defense)',
  1: '(Attack > Defense)',
}

/** Extra requirements on top of the trigger. Unused ones are dropped. */
function describeExtras(detail: EvolutionDetail): unknown[] {
  const name = (resource: { name: string }) => formatName(resource.name)
  return [
    detail.held_item && `holding ${name(detail.held_item)}`,
    detail.known_move && `knowing ${name(detail.known_move)}`,
    detail.known_move_type && `knowing a ${name(detail.known_move_type)} move`,
    // The data lists many places per species, so they are not named.
    (detail.location || detail.near_special_rock) && 'at a special location',
    detail.min_beauty && 'with high beauty',
    detail.relative_physical_stats != null && STAT_CONDITIONS[detail.relative_physical_stats],
    detail.needs_overworld_rain && 'in rain',
    detail.party_species && `with ${name(detail.party_species)} in the party`,
    detail.party_type && `with a ${name(detail.party_type)} type in the party`,
    detail.trade_species && `for ${name(detail.trade_species)}`,
    detail.turn_upside_down && 'holding the device upside down',
    detail.used_move &&
      `after using ${name(detail.used_move)} ${detail.min_move_count ?? 1} times`,
    detail.min_steps && `after ${detail.min_steps} steps`,
    detail.min_damage_taken &&
      `after taking ${detail.min_damage_taken}${detail.trigger?.name === 'recoil-damage' ? ' recoil' : ''} damage`,
    detail.time_of_day && `(${detail.time_of_day})`,
    detail.gender === 1 && '(female only)',
    detail.gender === 2 && '(male only)',
  ]
}

function describeDetail(detail: EvolutionDetail): string {
  const parts = [describeTrigger(detail), ...describeExtras(detail)].filter(Boolean).join(' ')
  return parts.charAt(0).toUpperCase() + parts.slice(1)
}

const REGIONS: Record<string, string> = {
  alola: 'Alolan',
  galar: 'Galarian',
  hisui: 'Hisuian',
  paldea: 'Paldean',
}

/** The regional form a method belongs to, or '' for the normal form. */
function regionalForm(detail: EvolutionDetail): string {
  const names = [detail.region, detail.required_pokemon_form, detail.evolved_pokemon_form]
  const match = names
    .map((resource) => /(?:^|-)(alola|galar|hisui|paldea)(?:-|$)/.exec(resource?.name ?? '')?.[1])
    .find(Boolean)
  return match ? REGIONS[match] : ''
}

/** "X (male only)" plus "X (female only)" is simply "X". */
function mergeGenders(texts: Set<string>): string[] {
  const merged = [...texts].map((text) => {
    const base = text.replace(/ \((?:fe)?male only\)$/, '')
    return texts.has(`${base} (male only)`) && texts.has(`${base} (female only)`) ? base : text
  })
  return [...new Set(merged)]
}

/** All ways into one species, with regional forms listed separately. */
function describeConditions(details: EvolutionDetail[]): string | null {
  const byForm = new Map<string, Set<string>>()
  for (const detail of details) {
    const text = describeDetail(detail)
    if (!text) continue
    const form = regionalForm(detail)
    // A set, because the API repeats a method once per game.
    byForm.set(form, (byForm.get(form) ?? new Set()).add(text))
  }
  const groups = [...byForm]
    .sort(([a], [b]) => Number(a !== '') - Number(b !== ''))
    .map(([form, texts]) => (form ? `${form} form: ` : '') + mergeGenders(texts).join(' or '))
  return groups.join(' · ') || null
}

/** Flatten the evolution tree into stages; branches share a stage. */
export function getEvolutionStages(root: ChainLink): Evolution[][] {
  const stages: Evolution[][] = []
  const visit = (link: ChainLink, depth: number) => {
    const id = idFromUrl(link.species.url)
    if (id !== null) {
      ;(stages[depth] ??= []).push({
        id,
        name: formatName(link.species.name),
        condition: describeConditions(link.evolution_details),
      })
    }
    link.evolves_to.forEach((next) => visit(next, depth + 1))
  }
  visit(root, 0)
  return stages
}
