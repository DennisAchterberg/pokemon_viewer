export function TypeBadge({ type }: { type: string }) {
  return (
    <span className="type-badge" data-type={type}>
      {type}
    </span>
  )
}
