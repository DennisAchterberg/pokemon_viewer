import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MAX_DEX_ID } from '../domain/dex.ts'
import { formatDexNumber } from '../domain/format.ts'
import {
  useEncounters,
  useEvolutionChain,
  usePokemon,
  useSpecies,
} from '../hooks/usePokedexData.ts'
import { AreaTab } from './detail/AreaTab.tsx'
import { EvolutionTab } from './detail/EvolutionTab.tsx'
import { InfoTab } from './detail/InfoTab.tsx'
import { StatsTab } from './detail/StatsTab.tsx'
import { Sprite } from './Sprite.tsx'
import { ErrorMessage, Loading } from './StatusMessage.tsx'

const TABS = ['Info', 'Stats', 'Evolution', 'Area'] as const
type Tab = (typeof TABS)[number]

export function DetailPanel({ id }: { id: number }) {
  const [tab, setTab] = useState<Tab>('Info')
  const pokemon = usePokemon(id)
  const species = useSpecies(id)
  const chainUrl = species.data?.evolution_chain?.url
  // Fetched before their tabs are opened, so a visited Pokémon is complete offline.
  useEncounters(id)
  useEvolutionChain(chainUrl)

  const error = pokemon.error ?? species.error
  const name = species.data?.names.find((entry) => entry.language.name === 'en')?.name ?? ''

  return (
    <section className="panel detail-panel" aria-label="Pokémon details">
      <nav className="detail-nav">
        <Link to="/" className="button detail-nav__back">
          ◀ List
        </Link>
        {id > 1 && (
          <Link to={`/pokemon/${id - 1}`} className="button" aria-label="Previous Pokémon">
            ▲
          </Link>
        )}
        {id < MAX_DEX_ID && (
          <Link to={`/pokemon/${id + 1}`} className="button" aria-label="Next Pokémon">
            ▼
          </Link>
        )}
      </nav>

      <div className="tabs" role="tablist">
        {TABS.map((label) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={tab === label}
            className="tab"
            onClick={() => setTab(label)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="detail-content" role="tabpanel">
        <div className="identity">
          <Sprite id={id} name={name || formatDexNumber(id)} />
          <h2>
            <small>{formatDexNumber(id)}</small>
            {name}
          </h2>
        </div>
        {error ? (
          <ErrorMessage
            error={error}
            onRetry={() => {
              void pokemon.refetch()
              void species.refetch()
            }}
          />
        ) : !pokemon.data || !species.data ? (
          <Loading />
        ) : (
          <>
            {tab === 'Info' && <InfoTab key={id} pokemon={pokemon.data} species={species.data} />}
            {tab === 'Stats' && <StatsTab pokemon={pokemon.data} />}
            {tab === 'Evolution' && <EvolutionTab url={chainUrl} />}
            {tab === 'Area' && <AreaTab id={id} />}
          </>
        )}
      </div>
    </section>
  )
}
