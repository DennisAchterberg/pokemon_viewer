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

  it('clears the selected types', async () => {
    respond({ results: [], pokemon: [] })
    renderAt('/')
    const fire = screen.getByRole('button', { name: 'fire', hidden: true })
    fireEvent.click(fire)
    expect(fire.getAttribute('aria-pressed')).toBe('true')

    fireEvent.click(screen.getByRole('button', { name: 'Clear', hidden: true }))

    expect(fire.getAttribute('aria-pressed')).toBe('false')
  })

  it('applies and remembers the chosen theme', () => {
    respond({ results: [] })
    renderAt('/')
    fireEvent.change(screen.getByRole('combobox', { name: 'Theme', hidden: true }), {
      target: { value: 'rival-blue' },
    })
    expect(document.documentElement.dataset.theme).toBe('rival-blue')
    expect(localStorage.getItem('pokedex-settings')).toContain('rival-blue')
    localStorage.clear()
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
