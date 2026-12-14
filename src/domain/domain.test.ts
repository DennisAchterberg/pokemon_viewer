import { describe, expect, it } from 'vitest'
import { idFromUrl, MAX_DEX_ID, parseDexId } from './dex.ts'
import { groupEncounters } from './encounters.ts'
import { getEvolutionStages } from './evolution.ts'
import { filterPokemon, type Filters } from './filters.ts'
import { formatDexNumber, formatName, formatWeight, pickFlavorText } from './format.ts'
import { getSprite } from './sprites.ts'
import { DEFAULT_SETTINGS, parseSettings } from '../settings/settings.ts'

const named = (name: string, url = '') => ({ name, url })

describe('dex ids', () => {
  it('accepts only numbers inside the dex', () => {
    expect(parseDexId('25')).toBe(25)
    for (const bad of [undefined, '', '0', '-1', '1.5', 'abc', String(MAX_DEX_ID + 1)]) {
      expect(parseDexId(bad)).toBeNull()
    }
  })

  it('reads ids from resource URLs', () => {
    expect(idFromUrl('https://pokeapi.co/api/v2/pokemon-species/133/')).toBe(133)
    expect(idFromUrl('https://pokeapi.co/api/v2/')).toBeNull()
  })
})

describe('getSprite', () => {
  it.each([
    [1, 'emerald', 'generation-iii/emerald/1.png'],
    [386, 'emerald', 'generation-iii/emerald/386.png'],
    [387, 'emerald', 'generation-iv/platinum/387.png'],
    [494, 'emerald', 'generation-v/black-white/494.png'],
    [650, 'emerald', 'sprites/pokemon/650.png'],
    [151, 'red-blue', 'generation-i/red-blue/transparent/151.png'],
    [152, 'red-blue', 'generation-iii/emerald/152.png'],
    [1025, 'home', 'other/home/1025.png'],
  ] as const)('picks the right file for #%i with %s', (id, set, suffix) => {
    expect(getSprite(id, set).src.endsWith(suffix)).toBe(true)
  })

  it('marks only high-resolution art as smooth', () => {
    expect(getSprite(1, 'official-artwork').pixelArt).toBe(false)
    expect(getSprite(1, 'emerald').pixelArt).toBe(true)
  })
})

describe('parseSettings', () => {
  it('keeps valid values', () => {
    const stored = { theme: 'umbreon-dark', spriteSet: 'crystal' }
    expect(parseSettings(JSON.stringify(stored))).toEqual(stored)
  })

  it.each([null, '', 'null', '42', '{broken', '{"theme":"toString","spriteSet":5}'])(
    'falls back to the defaults for %s',
    (raw) => {
      expect(parseSettings(raw)).toEqual(DEFAULT_SETTINGS)
    },
  )
})

describe('format', () => {
  it('formats numbers, names and weights', () => {
    expect(formatDexNumber(7)).toBe('No.007')
    expect(formatDexNumber(1025)).toBe('No.1025')
    expect(formatName('mr-mime')).toBe('Mr. Mime')
    expect(formatName('iron-valiant')).toBe('Iron Valiant')
    expect(formatWeight(60)).toBe('6.0 kg')
  })

  it('prefers Gen-3 English text and removes line breaks', () => {
    const entry = (text: string, language: string, version: string) => ({
      flavor_text: text,
      language: named(language),
      version: named(version),
    })
    expect(
      pickFlavorText([
        entry('Deutsch', 'de', 'emerald'),
        entry('Elec­\ntric\fsacs.', 'en', 'ruby'),
        entry('Newer.', 'en', 'sword'),
      ]),
    ).toBe('Electric sacs.')
    expect(pickFlavorText([])).toBeNull()
  })
})

describe('filterPokemon', () => {
  const list = [
    { id: 4, name: 'Charmander' },
    { id: 25, name: 'Pikachu' },
    { id: 250, name: 'Ho-Oh' },
    { id: 255, name: 'Torchic' },
  ]
  const run = (filters: Partial<Filters>) =>
    filterPokemon(list, { query: '', generation: null, typeSets: [], ...filters }).map((e) => e.id)

  it('searches by name, ignoring case and punctuation', () => {
    expect(run({ query: 'PIKA' })).toEqual([25])
    expect(run({ query: 'hooh' })).toEqual([250])
    expect(run({ query: '!!' })).toEqual([])
  })

  it('searches by number', () => {
    expect(run({ query: '025' })).toEqual([25])
    expect(run({ query: '#4' })).toEqual([4])
    expect(run({ query: '25' })).toEqual([25, 250, 255])
  })

  it('combines generation and type filters', () => {
    expect(run({ generation: 3 })).toEqual([255])
    expect(run({ typeSets: [new Set([4, 250, 255]), new Set([250])] })).toEqual([250])
  })
})

describe('groupEncounters', () => {
  it('groups by game with Gen-3 first and merges levels', () => {
    const detail = (min: number, max: number) => ({
      method: named('walk'),
      min_level: min,
      max_level: max,
    })
    const result = groupEncounters([
      {
        location_area: named('viridian-forest-area'),
        version_details: [
          { version: named('red'), encounter_details: [detail(3, 3)] },
          { version: named('emerald'), encounter_details: [detail(5, 7), detail(4, 4)] },
        ],
      },
    ])
    expect(result.map((game) => game.version)).toEqual(['emerald', 'red'])
    expect(result[0].locations[0]).toEqual({
      location: 'Viridian Forest',
      methods: ['Walk'],
      minLevel: 4,
      maxLevel: 7,
    })
  })
})

describe('getEvolutionStages', () => {
  it('puts branches in the same stage and describes conditions', () => {
    const detail = {
      trigger: named('use-item'),
      min_level: null,
      min_happiness: null,
      item: named('water-stone'),
      held_item: null,
      time_of_day: '',
    }
    const link = (name: string, id: number) => ({
      species: named(name, `https://x/pokemon-species/${id}/`),
      evolution_details: [detail, detail],
      evolves_to: [],
    })
    const stages = getEvolutionStages({
      ...link('eevee', 133),
      evolution_details: [],
      evolves_to: [link('vaporeon', 134), link('jolteon', 135)],
    })
    expect(stages.map((stage) => stage.length)).toEqual([1, 2])
    expect(stages[0][0].condition).toBeNull()
    expect(stages[1][0].condition).toBe('Use Water Stone')
  })
})
