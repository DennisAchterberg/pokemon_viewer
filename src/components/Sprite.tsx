import { useState } from 'react'
import { getSprite } from '../domain/sprites.ts'
import { useSettings } from '../settings/context.ts'

export function Sprite({ id, name }: { id: number; name: string }) {
  const { src, pixelArt } = getSprite(id, useSettings().settings.spriteSet)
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
      // A new element per URL: a reused one shows the old picture while loading.
      key={src}
      className={pixelArt ? 'sprite' : 'sprite sprite--smooth'}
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
