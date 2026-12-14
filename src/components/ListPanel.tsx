import { useEffect, useRef, useState, type UIEvent } from 'react'
import { Link } from 'react-router-dom'
import { GENERATIONS, TYPE_NAMES } from '../domain/dex.ts'
import { filterPokemon } from '../domain/filters.ts'
import { formatDexNumber } from '../domain/format.ts'
import { usePokemonIndex, useTypeSets } from '../hooks/usePokedexData.ts'
import { Sprite } from './Sprite.tsx'
import { ErrorMessage, Loading } from './StatusMessage.tsx'

const MAX_TYPES = 2

export function ListPanel({ selectedId }: { selectedId: number | null }) {
  const index = usePokemonIndex()
  const [query, setQuery] = useState('')
  const [generation, setGeneration] = useState<number | null>(null)
  const [types, setTypes] = useState<string[]>([])
  const [highlightedId, setHighlightedId] = useState(selectedId)
  const [previousSelectedId, setPreviousSelectedId] = useState(selectedId)
  const listRef = useRef<HTMLUListElement>(null)
  // Scroll position set by the app itself, to tell it apart from the user scrolling.
  const autoScrollTop = useRef<number | null>(null)
  const typeFilter = useTypeSets(types)

  const { typeSets } = typeFilter
  const typeFilterReady = typeSets.length === types.length
  const entries = filterPokemon(index.data ?? [], { query, generation, typeSets })
  const preview = entries.find((entry) => entry.id === highlightedId) ??
    entries.find((entry) => entry.id === selectedId) ??
    entries[0]
  const ready = index.data !== undefined && typeFilterReady

  // A newly opened Pokémon takes over the preview. Adjusting state during render
  // is React's recommended alternative to an effect for reacting to a prop change.
  if (selectedId !== previousSelectedId) {
    setPreviousSelectedId(selectedId)
    // Keep the last opened one when going back to the list (nothing selected).
    if (selectedId !== null) setHighlightedId(selectedId)
  }

  // Scroll to the open Pokémon if it is out of view (deep link, ▲/▼, evolution).
  useEffect(() => {
    const list = listRef.current
    const row = list?.querySelector('[aria-current="page"]')
    if (!list || !row) return
    const view = list.getBoundingClientRect()
    const box = row.getBoundingClientRect()
    if (box.top < view.top || box.bottom > view.bottom) {
      list.scrollTop += box.top - view.top
      // Read back: the browser clamps the value near the end of the list.
      autoScrollTop.current = list.scrollTop
    }
  }, [selectedId, ready])

  const resetScroll = () => {
    if (listRef.current) listRef.current.scrollTop = 0
    setHighlightedId(null)
  }

  const toggleType = (type: string) => {
    resetScroll()
    setTypes((current) =>
      current.includes(type)
        ? current.filter((other) => other !== type)
        : [...current, type].slice(-MAX_TYPES),
    )
  }

  // Like the games' cursor: the preview follows the row at the top while scrolling.
  const followScroll = (event: UIEvent<HTMLUListElement>) => {
    const list = event.currentTarget
    if (list.scrollTop === autoScrollTop.current) return
    autoScrollTop.current = null
    const rowHeight = list.firstElementChild?.getBoundingClientRect().height
    if (!rowHeight) return
    const entry = entries[Math.round(list.scrollTop / rowHeight)]
    if (entry) setHighlightedId(entry.id)
  }

  return (
    <section className="panel list-panel" aria-label="Pokémon list">
      <div className="toolbar">
        <input
          type="search"
          className="field search"
          placeholder="Name or number"
          aria-label="Search name or number"
          value={query}
          maxLength={40}
          onChange={(event) => {
            resetScroll()
            setQuery(event.target.value)
          }}
        />
        <select
          className="field"
          aria-label="Generation"
          value={generation ?? ''}
          onChange={(event) => {
            resetScroll()
            setGeneration(event.target.value ? Number(event.target.value) : null)
          }}
        >
          <option value="">All gens</option>
          {GENERATIONS.map(({ id }) => (
            <option key={id} value={id}>
              Gen {id}
            </option>
          ))}
        </select>
        <details className="type-filter">
          <summary>Types{types.length > 0 && `: ${types.join(' + ')}`}</summary>
          <p>Pick up to {MAX_TYPES}. A Pokémon must have all picked types.</p>
          <div className="type-filter__options">
            {TYPE_NAMES.map((type) => (
              <button
                key={type}
                type="button"
                className="type-badge"
                data-type={type}
                aria-pressed={types.includes(type)}
                onClick={() => toggleType(type)}
              >
                {type}
              </button>
            ))}
          </div>
          <div className="type-filter__actions">
            <button
              type="button"
              className="button"
              disabled={types.length === 0}
              onClick={() => {
                resetScroll()
                setTypes([])
              }}
            >
              Clear
            </button>
          </div>
        </details>
      </div>

      {preview && (
        <div className="preview">
          <Sprite id={preview.id} name={preview.name} />
          <span className="preview__name">{preview.name}</span>
        </div>
      )}

      <div className="list-area">
        {index.isError && !index.data ? (
          <ErrorMessage error={index.error} onRetry={() => void index.refetch()} />
        ) : typeFilter.error ? (
          <ErrorMessage error={typeFilter.error} onRetry={typeFilter.retry} />
        ) : !ready ? (
          <Loading />
        ) : entries.length === 0 ? (
          <p className="status">No Pokémon match.</p>
        ) : (
          <ul className="dex-list" ref={listRef} onScroll={followScroll}>
            {entries.map((entry) => (
              <li key={entry.id}>
                <Link
                  to={`/pokemon/${entry.id}`}
                  className="dex-row"
                  aria-current={entry.id === selectedId ? 'page' : undefined}
                  onMouseEnter={() => setHighlightedId(entry.id)}
                  onFocus={() => setHighlightedId(entry.id)}
                >
                  <span className="dex-row__number">{formatDexNumber(entry.id)}</span>
                  <span>{entry.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="count">{ready ? `${entries.length} shown` : ' '}</p>
    </section>
  )
}
