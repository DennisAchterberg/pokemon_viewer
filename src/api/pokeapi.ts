import { MAX_DEX_ID } from '../domain/dex.ts'
import { fetchJson } from './client.ts'
import type {
  EvolutionChain,
  LocationEncounter,
  Pokemon,
  ResourceList,
  Species,
  TypeResponse,
} from './types.ts'

const BASE_URL = 'https://pokeapi.co/api/v2'

export const getSpeciesList = (signal?: AbortSignal) =>
  fetchJson<ResourceList>(`${BASE_URL}/pokemon-species?limit=${MAX_DEX_ID}`, signal)

export const getPokemon = (id: number, signal?: AbortSignal) =>
  fetchJson<Pokemon>(`${BASE_URL}/pokemon/${id}`, signal)

export const getSpecies = (id: number, signal?: AbortSignal) =>
  fetchJson<Species>(`${BASE_URL}/pokemon-species/${id}`, signal)

export const getEvolutionChain = (url: string, signal?: AbortSignal) =>
  fetchJson<EvolutionChain>(url, signal)

export const getEncounters = (id: number, signal?: AbortSignal) =>
  fetchJson<LocationEncounter[]>(`${BASE_URL}/pokemon/${id}/encounters`, signal)

export const getType = (name: string, signal?: AbortSignal) =>
  fetchJson<TypeResponse>(`${BASE_URL}/type/${name}`, signal)
