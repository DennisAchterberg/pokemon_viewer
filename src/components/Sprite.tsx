import { useState } from 'react'
import { getSpriteUrl } from '../domain/sprites.ts'

export function Sprite({ id, name }: { id: number; name: string }) {
  const src = getSpriteUrl(id)
  // Remember which URL failed, so a different Pokémon gets a fresh attempt.
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (failedSrc === src) {
    return (
      <span className="sprite sprite--missing" role="img" aria-label={name}>
        ?
      </span>
    )
  }
  return (
    <img
      className="sprite"
      // CORS mode keeps the offline cache small: the browser pads opaque
      // responses to several MB of quota each. Must be set before `src`.
      crossOrigin="anonymous"
      src={src}
      alt={name}
      width={96}
      height={96}
      loading="lazy"
      onError={() => setFailedSrc(src)}
    />
  )
}
