import { useQueries, useQuery } from '@tanstack/react-query'
import {
  getEncounters,
  getEvolutionChain,
  getPokemon,
  getSpecies,
  getSpeciesList,
  getType,
} from '../api/pokeapi.ts'
import type { ResourceList } from '../api/types.ts'
import { idFromUrl } from '../domain/dex.ts'
import type { DexEntry } from '../domain/filters.ts'
import { formatName } from '../domain/format.ts'

const toDexEntries = (list: ResourceList): DexEntry[] =>
  list.results.flatMap(({ name, url }) => {
    const id = idFromUrl(url)
    return id === null ? [] : [{ id, name: formatName(name) }]
  })

export function usePokemonIndex() {
  return useQuery({
    queryKey: ['species-list'],
    queryFn: ({ signal }) => getSpeciesList(signal),
    // `select` reshapes the cached response for the UI without storing a second copy.
    select: toDexEntries,
  })
}

export const usePokemon = (id: number) =>
  useQuery({ queryKey: ['pokemon', id], queryFn: ({ signal }) => getPokemon(id, signal) })

export const useSpecies = (id: number) =>
  useQuery({ queryKey: ['species', id], queryFn: ({ signal }) => getSpecies(id, signal) })

export const useEncounters = (id: number) =>
  useQuery({ queryKey: ['encounters', id], queryFn: ({ signal }) => getEncounters(id, signal) })

export const useEvolutionChain = (url: string | undefined) =>
  useQuery({
    queryKey: ['evolution-chain', url],
    queryFn: ({ signal }) => getEvolutionChain(url as string, signal),
    enabled: url !== undefined,
  })

/** Load the member ids of each selected type (one request per type, cached). */
export function useTypeSets(types: string[]) {
  const results = useQueries({
    queries: types.map((type) => ({
      queryKey: ['type', type],
      queryFn: ({ signal }: { signal: AbortSignal }) => getType(type, signal),
    })),
  })
  return {
    typeSets: results.flatMap(({ data }) =>
      data ? [new Set(data.pokemon.map(({ pokemon }) => idFromUrl(pokemon.url) ?? 0))] : [],
    ),
    error: results.find((result) => result.isError && !result.data)?.error ?? null,
    retry: () => results.forEach((result) => void result.refetch()),
  }
}
