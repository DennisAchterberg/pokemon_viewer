import type { Pokemon } from '../../api/types.ts'
import { titleCase } from '../../domain/format.ts'

/** Highest possible base stat in the games; used to scale the bars. */
const MAX_BASE_STAT = 255

/** Base stat bars and abilities. */
export function Stats({ pokemon }: { pokemon: Pokemon }) {
  const total = pokemon.stats.reduce((sum, stat) => sum + stat.base_stat, 0)
  return (
    <>
      <div className="card">
        <h3>Base stats</h3>
        {pokemon.stats.map(({ stat, base_stat }) => (
          <div className="stat" key={stat.name}>
            <span>{stat.name === 'hp' ? 'HP' : titleCase(stat.name)}</span>
            <strong>{base_stat}</strong>
            <meter min={0} max={MAX_BASE_STAT} value={base_stat} aria-label={stat.name} />
          </div>
        ))}
        <div className="stat">
          <span>Total</span>
          <strong>{total}</strong>
        </div>
      </div>
      <div className="card">
        <h3>Abilities</h3>
        <ul>
          {pokemon.abilities.map(({ ability, is_hidden }) => (
            <li key={ability.name}>
              {titleCase(ability.name)}
              {is_hidden && ' (hidden)'}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
