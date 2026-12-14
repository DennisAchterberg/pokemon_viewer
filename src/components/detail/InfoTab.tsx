import { useState } from 'react'
import type { Pokemon, Species } from '../../api/types.ts'
import { formatHeight, formatWeight, pickFlavorText } from '../../domain/format.ts'
import { TypeBadge } from '../TypeBadge.tsx'
import { Stats } from './Stats.tsx'

export function InfoTab({ pokemon, species }: { pokemon: Pokemon; species: Species }) {
  const [cryFailed, setCryFailed] = useState(false)
  const genus = species.genera.find((entry) => entry.language.name === 'en')?.genus
  const cry = pokemon.cries.latest ?? pokemon.cries.legacy

  const playCry = (url: string) => {
    setCryFailed(false)
    const audio = new Audio(url)
    audio.volume = 0.3
    audio.play().catch(() => setCryFailed(true))
  }

  return (
    <>
      <div className="card">
        {genus && <p className="genus">{genus}</p>}
        <p className="types">
          {[...pokemon.types]
            .sort((a, b) => a.slot - b.slot)
            .map(({ type }) => (
              <TypeBadge key={type.name} type={type.name} />
            ))}
        </p>
        <dl className="facts">
          <dt>Height</dt>
          <dd>{formatHeight(pokemon.height)}</dd>
          <dt>Weight</dt>
          <dd>{formatWeight(pokemon.weight)}</dd>
        </dl>
        {cry && (
          <button type="button" className="button" onClick={() => playCry(cry)}>
            ▶ Cry
          </button>
        )}
        {cryFailed && <p role="alert">The cry could not be played on this device.</p>}
      </div>
      <p className="card">
        {pickFlavorText(species.flavor_text_entries) ?? 'No Pokédex entry available.'}
      </p>
      <Stats pokemon={pokemon} />
    </>
  )
}
