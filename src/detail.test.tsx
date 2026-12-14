// @vitest-environment jsdom
import { QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App.tsx'
import { createQueryClient } from './queryClient.ts'

const named = (name: string, id = 0) => ({ name, url: `https://pokeapi.co/api/v2/x/${id}/` })

const species = {
  id: 25,
  names: [{ name: 'Pikachu', language: named('en') }],
  genera: [{ genus: 'Mouse Pokémon', language: named('en') }],
  flavor_text_entries: [],
  evolution_chain: { url: 'https://pokeapi.co/api/v2/evolution-chain/10/' },
}
const pokemon = {
  id: 25,
  height: 4,
  weight: 60,
  types: [{ slot: 1, type: named('electric') }],
  stats: [{ base_stat: 35, stat: named('hp') }],
  abilities: [{ is_hidden: true, ability: named('lightning-rod') }],
  cries: { latest: null, legacy: null },
}
const chain = {
  chain: { species: named('pikachu', 25), evolution_details: [], evolves_to: [] },
}

function fakeApi(input: RequestInfo | URL): Response {
  const url = String(input)
  const body = url.includes('pokemon-species?')
    ? { results: [named('bulbasaur', 1), named('pikachu', 25)] }
    : url.endsWith('/encounters')
      ? []
      : url.includes('evolution-chain')
        ? chain
        : url.includes('pokemon-species/')
          ? species
          : pokemon
  return new Response(JSON.stringify(body))
}

function renderAt(path: string) {
  const client = createQueryClient()
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return client
}

const previewName = () => document.querySelector('.preview__name')?.textContent

beforeEach(() => vi.stubGlobal('fetch', vi.fn(async (input) => fakeApi(input))))
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('detail view', () => {
  it('shows info, stats and abilities together', async () => {
    renderAt('/pokemon/25')
    expect(await screen.findByText('Mouse Pokémon')).toBeTruthy()
    expect(screen.getByText('0.4 m')).toBeTruthy()
    expect(screen.getByText('Lightning Rod (hidden)')).toBeTruthy()
    expect(screen.getByText('No Pokédex entry available.')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Cry/ })).toBeNull()
  })

  it('has empty states for evolution and area', async () => {
    renderAt('/pokemon/25')
    await screen.findByText('Mouse Pokémon')
    fireEvent.click(screen.getByRole('tab', { name: 'Evolution' }))
    expect(await screen.findByText('This Pokémon does not evolve.')).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: 'Area' }))
    expect(await screen.findByText(/no wild locations/)).toBeTruthy()
  })

  it('shows a placeholder when a sprite cannot be loaded', async () => {
    renderAt('/pokemon/25')
    await screen.findByText('Mouse Pokémon')
    fireEvent.error(document.querySelector('.identity img') as HTMLImageElement)
    expect(document.querySelector('.identity .sprite--missing')).toBeTruthy()
  })

  it('keeps showing loaded data when a later refresh fails', async () => {
    const client = renderAt('/pokemon/25')
    await screen.findByText('Mouse Pokémon')
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 404 })))
    await client.invalidateQueries()
    await waitFor(() => expect(client.isFetching()).toBe(0))
    expect(screen.getByText('Mouse Pokémon')).toBeTruthy()
    expect(screen.getByRole('link', { name: /Bulbasaur/, hidden: true })).toBeTruthy()
  })

  it('keeps the preview on the last opened Pokémon after going back', async () => {
    renderAt('/pokemon/25')
    await screen.findByText('Mouse Pokémon')
    await waitFor(() => expect(previewName()).toBe('Pikachu'))
    fireEvent.click(screen.getByRole('link', { name: /List/ }))
    expect(previewName()).toBe('Pikachu')
  })
})
