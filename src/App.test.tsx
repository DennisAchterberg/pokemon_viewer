// @vitest-environment jsdom
import { QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from './App.tsx'
import { createQueryClient } from './queryClient.ts'

const resource = (name: string, id: number) => ({
  name,
  url: `https://pokeapi.co/api/v2/pokemon-species/${id}/`,
})

function renderAt(path: string) {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const respond = (body: unknown, status = 200) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(body), { status })),
  )

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('lists Pokémon and filters them by search', async () => {
    respond({ results: [resource('bulbasaur', 1), resource('pikachu', 25)] })
    renderAt('/')
    expect(await screen.findByRole('link', { name: /Bulbasaur/ })).toBeTruthy()

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'pika' } })

    expect(screen.queryByRole('link', { name: /Bulbasaur/ })).toBeNull()
    expect(screen.getByRole('link', { name: /Pikachu/ })).toBeTruthy()
  })

  it('shows an error with a retry button when the API fails', async () => {
    respond({}, 404)
    renderAt('/')
    expect(await screen.findByText(/request failed \(404\)/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy()
  })

  it('rejects an invalid Pokédex number', () => {
    respond({ results: [] })
    renderAt('/pokemon/9999')
    expect(screen.getByText(/Not found/)).toBeTruthy()
  })
})
