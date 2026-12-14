import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, fetchJson } from './client.ts'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const stubFetch = (implementation: () => Promise<Response>) =>
  vi.stubGlobal('fetch', vi.fn(implementation))

describe('fetchJson', () => {
  it('returns the parsed body', async () => {
    stubFetch(async () => new Response('{"id":25}'))
    await expect(fetchJson('https://x')).resolves.toEqual({ id: 25 })
  })

  it.each([
    ['a network failure', () => Promise.reject(new TypeError('offline')), undefined],
    ['an HTTP error', async () => new Response('', { status: 500 }), 500],
    ['an HTML body', async () => new Response('<html>'), 200],
  ])('turns %s into an ApiError', async (_case, implementation, status) => {
    stubFetch(implementation)
    const error = await fetchJson('https://x').catch((reason: unknown) => reason)
    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(status)
  })

  it('passes a cancellation through unchanged', async () => {
    const reason = new DOMException('cancelled', 'AbortError')
    stubFetch(() => Promise.reject(reason))
    const controller = new AbortController()
    controller.abort()
    await expect(fetchJson('https://x', controller.signal)).rejects.toBe(reason)
  })

  it.each(['timeout', 'cancellation'])(
    'still aborts on %s without AbortSignal.any',
    async (cause) => {
      const timeout = new AbortController()
      const cancel = new AbortController()
      vi.spyOn(AbortSignal, 'timeout').mockReturnValue(timeout.signal)
      let used: AbortSignal | undefined
      vi.stubGlobal('fetch', vi.fn(async (_url, init) => {
        used = init.signal
        return new Response('{}')
      }))
      const original = AbortSignal.any
      Reflect.deleteProperty(AbortSignal, 'any')
      try {
        await fetchJson('https://x', cancel.signal)
      } finally {
        AbortSignal.any = original
      }
      expect(used?.aborted).toBe(false)
      ;(cause === 'timeout' ? timeout : cancel).abort()
      expect(used?.aborted).toBe(true)
    },
  )

  it('works in browsers without AbortSignal.any (iOS before 17.4)', async () => {
    stubFetch(async () => new Response('{}'))
    const original = AbortSignal.any
    Reflect.deleteProperty(AbortSignal, 'any')
    try {
      await expect(fetchJson('https://x', new AbortController().signal)).resolves.toEqual({})
    } finally {
      AbortSignal.any = original
    }
  })
})
