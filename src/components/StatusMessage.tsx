export function ErrorMessage({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="status" role="alert">
      <p>{error.message}</p>
      <button type="button" className="button" onClick={onRetry}>
        Retry
      </button>
    </div>
  )
}

export function Loading() {
  return (
    <p className="status" role="status">
      Loading…
    </p>
  )
}
