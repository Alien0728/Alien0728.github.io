import { afterEach, describe, expect, it, vi } from 'vitest'
import { AskClientError, streamAsk } from './client'

const REQUEST = { lang: 'en' as const, messages: [{ role: 'user' as const, content: 'hi' }] }

function sse(...events: [string, unknown][]) {
  const text = events.map(([event, data]) => `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`).join('')
  return new Response(text, { headers: { 'Content-Type': 'text/event-stream' } })
}

function setOnLine(value: boolean) {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(value)
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('streamAsk', () => {
  it('still sends when navigator.onLine is false (Android can report that wrongly after the background)', async () => {
    setOnLine(false)
    const fetch = vi.fn(async () => sse(['text', { text: 'Hello' }], ['done', { stopReason: 'end_turn' }]))
    vi.stubGlobal('fetch', fetch)
    const texts: string[] = []
    await streamAsk(REQUEST, { url: '/api/ask', onEvent: (e) => e.type === 'text' && texts.push(e.data.text) })
    expect(fetch).toHaveBeenCalledOnce()
    expect(texts).toEqual(['Hello'])
  })

  it('reports offline when the request fails and the browser says it is offline', async () => {
    setOnLine(false)
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))))
    const err = await streamAsk(REQUEST, { url: '/api/ask', onEvent: () => {} }).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(AskClientError)
    expect((err as AskClientError).code).toBe('offline')
  })

  it('reports a network error when the request fails while online', async () => {
    setOnLine(true)
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))))
    const err = await streamAsk(REQUEST, { url: '/api/ask', onEvent: () => {} }).catch((e: unknown) => e)
    expect((err as AskClientError).code).toBe('network')
  })
})
