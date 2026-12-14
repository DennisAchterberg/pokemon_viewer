import type { ChainLink, EvolutionDetail } from '../api/types.ts'
import { idFromUrl } from './dex.ts'
import { formatName, titleCase } from './format.ts'

export interface Evolution {
  id: number
  name: string
  /** How to reach this form; null for the first stage. */
  condition: string | null
}

function describeDetail(detail: EvolutionDetail): string {
  const parts: string[] = []
  const trigger = detail.trigger?.name
  if (detail.min_level !== null) parts.push(`Lv. ${detail.min_level}`)
  else if (detail.item) parts.push(titleCase(detail.item.name))
  else if (trigger === 'trade') parts.push('Trade')
  else if (detail.min_happiness !== null) parts.push('High friendship')
  else if (trigger === 'level-up') parts.push('Level up')
  else if (trigger) parts.push(titleCase(trigger))
  if (detail.held_item) parts.push(`holding ${titleCase(detail.held_item.name)}`)
  if (detail.time_of_day) parts.push(`(${detail.time_of_day})`)
  return parts.join(' ')
}

/** Flatten the evolution tree into stages; branches share a stage. */
export function getEvolutionStages(root: ChainLink): Evolution[][] {
  const stages: Evolution[][] = []
  const visit = (link: ChainLink, depth: number) => {
    const id = idFromUrl(link.species.url)
    if (id !== null) {
      // The API repeats a method once per game, so de-duplicate the texts.
      const conditions = [...new Set(link.evolution_details.map(describeDetail).filter(Boolean))]
      ;(stages[depth] ??= []).push({
        id,
        name: formatName(link.species.name),
        condition: conditions.join(' or ') || null,
      })
    }
    link.evolves_to.forEach((next) => visit(next, depth + 1))
  }
  visit(root, 0)
  return stages
}
