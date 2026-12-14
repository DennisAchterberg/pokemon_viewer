import { describe, expect, it } from 'vitest'
import type { EvolutionDetail } from '../api/types.ts'
import { getEvolutionStages } from './evolution.ts'

const named = (name: string) => ({ name, url: `https://x/${name}/` })

function condition(changes: Partial<EvolutionDetail>): string | null {
  const detail: EvolutionDetail = {
    trigger: named('level-up'),
    min_level: null,
    min_happiness: null,
    item: null,
    held_item: null,
    time_of_day: '',
    ...changes,
  }
  const species = (id: number) => ({ name: 'x', url: `https://x/pokemon-species/${id}/` })
  return getEvolutionStages({
    species: species(1),
    evolution_details: [],
    evolves_to: [{ species: species(2), evolution_details: [detail], evolves_to: [] }],
  })[1][0].condition
}

describe('evolution conditions', () => {
  it.each<[string, Partial<EvolutionDetail>]>([
    ['Lv. 16', { min_level: 16 }],
    ['Trade', { trigger: named('trade') }],
    ['High friendship (night)', { min_happiness: 160, time_of_day: 'night' }],
    ['Lv. 20 (Attack > Defense)', { min_level: 20, relative_physical_stats: 1 }],
    ['Lv. 20 (Attack = Defense)', { min_level: 20, relative_physical_stats: 0 }],
    ['Lv. 20 (Attack < Defense)', { min_level: 20, relative_physical_stats: -1 }],
    ['Use Dawn Stone (male only)', { item: named('dawn-stone'), gender: 2 }],
    ['Lv. 33 (female only)', { min_level: 33, gender: 1 }],
    ['Level up knowing Rollout', { known_move: named('rollout') }],
    ['Level up knowing a Fairy move', { known_move_type: named('fairy') }],
    ['Level up at a special location', { location: named('eterna-forest') }],
    [
      'After using Rage Fist 20 times',
      { trigger: named('use-move'), used_move: named('rage-fist'), min_move_count: 20 },
    ],
    [
      'At a special location after taking 49 damage',
      { trigger: named('take-damage'), location: named('dusty-bowl'), min_damage_taken: 49 },
    ],
    [
      'After taking 294 recoil damage',
      { trigger: named('recoil-damage'), min_damage_taken: 294 },
    ],
    [
      'Alolan form: Use Ice Stone',
      { trigger: named('use-item'), item: named('ice-stone'), required_pokemon_form: named('vulpix-alola') },
    ],
    ['Level up after 1000 steps', { min_steps: 1000 }],
    ['Level up with high beauty', { min_beauty: 171 }],
    ['High affection', { min_affection: 2 }],
    ['Lv. 50 in rain', { min_level: 50, needs_overworld_rain: true }],
    ['Level up with Remoraid in the party', { party_species: named('remoraid') }],
    ['Lv. 32 with a Dark type in the party', { min_level: 32, party_type: named('dark') }],
    ['Trade for Shelmet', { trigger: named('trade'), trade_species: named('shelmet') }],
    ['Lv. 30 holding the device upside down', { min_level: 30, turn_upside_down: true }],
  ])('describes "%s"', (expected, changes) => {
    expect(condition(changes)).toBe(expected)
  })
})

describe('regional forms', () => {
  it('keeps their methods apart from the normal one', () => {
    const base = { min_level: null, min_happiness: null, item: null, held_item: null, time_of_day: '' }
    const species = (id: number) => ({ name: 'x', url: `https://x/pokemon-species/${id}/` })
    const persian = [
      { ...base, trigger: named('level-up'), min_happiness: 160, required_pokemon_form: named('meowth-alola') },
      { ...base, trigger: named('level-up'), min_level: 28 },
    ]
    const stages = getEvolutionStages({
      species: species(52),
      evolution_details: [],
      evolves_to: [{ species: species(53), evolution_details: persian, evolves_to: [] }],
    })
    expect(stages[1][0].condition).toBe('Lv. 28 · Alolan form: High friendship')
  })
})

describe('gender variants', () => {
  it('drops the gender when both lead to the same species', () => {
    const detail = (gender: number) => ({
      trigger: named('level-up'), min_level: 25, min_happiness: null,
      item: null, held_item: null, time_of_day: '', gender,
    })
    const species = (id: number) => ({ name: 'x', url: `https://x/pokemon-species/${id}/` })
    const stages = getEvolutionStages({
      species: species(677),
      evolution_details: [],
      evolves_to: [{ species: species(678), evolution_details: [detail(1), detail(2)], evolves_to: [] }],
    })
    expect(stages[1][0].condition).toBe('Lv. 25')
  })
})
