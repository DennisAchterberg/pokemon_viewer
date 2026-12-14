const TIMEOUT_MS = 15_000

/** Error for any failed API call; `status` is set when the server answered. */
export class ApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** Abort on timeout or cancellation. AbortSignal.any is missing before iOS 17.4. */
function combineSignals(timeout: AbortSignal, signal?: AbortSignal): AbortSignal {
  if (!signal) return timeout
  if ('any' in AbortSignal) return AbortSignal.any([signal, timeout])
  const controller = new AbortController()
  for (const source of [signal, timeout]) {
    if (source.aborted) controller.abort(source.reason)
    else source.addEventListener('abort', () => controller.abort(source.reason), { once: true })
  }
  return controller.signal
}

/** GET a URL and parse the JSON body, turning every failure into an ApiError. */
export async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  let response: Response
  try {
    response = await fetch(url, {
      signal: combineSignals(timeout, signal),
    })
  } catch (error) {
    // Let React Query's own cancellation pass through untouched.
    if (signal?.aborted) throw error
    throw new ApiError('Network error. Check your connection.')
  }
  if (!response.ok) {
    throw new ApiError(`PokéAPI request failed (${response.status}).`, response.status)
  }
  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError('PokéAPI sent an unreadable response.', response.status)
  }
}
