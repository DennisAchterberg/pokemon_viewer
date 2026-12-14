import { Link } from 'react-router-dom'
import { parseDexId } from '../../domain/dex.ts'
import { getEvolutionStages } from '../../domain/evolution.ts'
import { useEvolutionChain } from '../../hooks/usePokedexData.ts'
import { Sprite } from '../Sprite.tsx'
import { ErrorMessage, Loading } from '../StatusMessage.tsx'

export function EvolutionTab({ url }: { url: string | undefined }) {
  const chain = useEvolutionChain(url)

  if (!url) return <p className="card">No evolution data.</p>
  if (chain.isError && !chain.data) {
    return <ErrorMessage error={chain.error} onRetry={() => void chain.refetch()} />
  }
  if (!chain.data) return <Loading />

  const stages = getEvolutionStages(chain.data.chain)
  return (
    <div className="card">
      {stages.length < 2 && <p>This Pokémon does not evolve.</p>}
      {stages.map((stage, depth) => (
        <div className="stage" key={depth}>
          {stage.map(({ id, name, condition }) => {
            const content = (
              <>
                <Sprite id={id} name={name} />
                <span>{name}</span>
                {condition && <small>{condition}</small>}
              </>
            )
            // Species beyond the dex limit have no detail page to link to.
            return parseDexId(String(id)) ? (
              <Link key={id} to={`/pokemon/${id}`} className="stage__entry">
                {content}
              </Link>
            ) : (
              <div key={id} className="stage__entry">
                {content}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
