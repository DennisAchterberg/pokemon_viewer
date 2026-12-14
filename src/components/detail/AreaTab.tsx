import { groupEncounters } from '../../domain/encounters.ts'
import { titleCase } from '../../domain/format.ts'
import { useEncounters } from '../../hooks/usePokedexData.ts'
import { ErrorMessage, Loading } from '../StatusMessage.tsx'

export function AreaTab({ id }: { id: number }) {
  const encounters = useEncounters(id)

  if (encounters.isError && !encounters.data) {
    return <ErrorMessage error={encounters.error} onRetry={() => void encounters.refetch()} />
  }
  if (!encounters.data) return <Loading />

  const games = groupEncounters(encounters.data)
  if (games.length === 0) {
    return (
      <p className="card">
        PokéAPI lists no wild locations. This Pokémon may come from evolution, trade or events, or
        only appear in games without location data.
      </p>
    )
  }
  return (
    <>
      {games.map(({ version, locations }, position) => (
        <details className="card" key={`${id}-${version}`} open={position === 0}>
          <summary>
            {titleCase(version)} ({locations.length})
          </summary>
          <ul>
            {locations.map((location) => (
              <li key={location.location}>
                <strong>{location.location}</strong>
                <br />
                {location.methods.join(', ')} · Lv. {location.minLevel}
                {location.maxLevel > location.minLevel && `–${location.maxLevel}`}
              </li>
            ))}
          </ul>
        </details>
      ))}
    </>
  )
}
