import { Link, useMatch } from 'react-router-dom'
import { DetailPanel } from '../components/DetailPanel.tsx'
import { DeviceShell } from '../components/DeviceShell.tsx'
import { ListPanel } from '../components/ListPanel.tsx'
import { parseDexId } from '../domain/dex.ts'

/**
 * One page for both routes: wide screens show list and detail side by side,
 * narrow screens show one of them (CSS). The list stays mounted either way, so
 * search, filters and scroll position survive a visit to a detail view.
 */
export function PokedexPage() {
  const match = useMatch('/pokemon/:id')
  const isList = useMatch('/') !== null
  const id = parseDexId(match?.params.id)

  return (
    <DeviceShell>
      <div className={`screens ${isList ? 'screens--list' : 'screens--detail'}`}>
        <ListPanel selectedId={id} />
        {id !== null ? (
          <DetailPanel id={id} />
        ) : (
          <section className="panel detail-panel">
            <div className="status">
              <p>
                {isList ? 'Select a Pokémon.' : 'Not found. There is no Pokémon at this address.'}
              </p>
              {!isList && (
                <Link className="button" to="/">
                  Back to list
                </Link>
              )}
            </div>
          </section>
        )}
      </div>
    </DeviceShell>
  )
}
