import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// useAsk keeps one conversation per tab in module state, so each test loads a fresh copy.
async function load() {
  vi.resetModules()
  const mod = await import('./useAsk')
  return { ...mod, ask: mod.useAsk() }
}

function answer(text = 'Hello') {
  const body = `event: text\ndata: ${JSON.stringify({ text })}\n\nevent: done\ndata: {"stopReason":"end_turn"}\n\n`
  return new Response(body, { headers: { 'Content-Type': 'text/event-stream' } })
}

/** A request that never answers, like one on a connection the phone dropped. Rejects on abort, as fetch does. */
function hang(_url: string, init?: RequestInit) {
  return new Promise<Response>((_, reject) =>
    init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError'))),
  )
}

let hidden = false
function setHidden(value: boolean) {
  hidden = value
  document.dispatchEvent(new Event('visibilitychange'))
}

beforeEach(() => {
  hidden = false
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  sessionStorage.clear()
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance', 'Date'] })
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('useAsk retry', () => {
  it('Retry sends the question again and gets an answer, even if navigator.onLine says offline', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    const fetch = vi.fn().mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValueOnce(answer('Hi again'))
    vi.stubGlobal('fetch', fetch)
    const { ask } = await load()

    ask.ask('Who are you?')
    await vi.runAllTimersAsync()
    expect(ask.turns.value[0]).toMatchObject({ status: 'failed', error: 'offline' })

    ask.retry()
    await vi.runAllTimersAsync()
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(ask.turns.value[0]).toMatchObject({ status: 'done', answer: 'Hi again' })
  })

  it('keeps a failure that comes back at once on "Thinking…" briefly, so Retry visibly does something', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    const { ask, MIN_ATTEMPT_MS } = await load()

    ask.ask('Who are you?')
    await vi.advanceTimersByTimeAsync(MIN_ATTEMPT_MS - 100)
    expect(ask.turns.value[0]!.status).toBe('streaming')
    await vi.advanceTimersByTimeAsync(100)
    expect(ask.turns.value[0]).toMatchObject({ status: 'failed', error: 'network' })
  })

  it('Stop during that wait stops instead of failing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    const { ask } = await load()

    ask.ask('Who are you?')
    await vi.advanceTimersByTimeAsync(100)
    ask.stop()
    await vi.runAllTimersAsync()
    expect(ask.turns.value[0]!.status).toBe('stopped')
  })
})

describe('useAsk in the background', () => {
  it('re-sends a request whose connection died while the page was hidden, once the page is back', async () => {
    const fetch = vi.fn().mockImplementationOnce(hang).mockResolvedValueOnce(answer('Back again'))
    vi.stubGlobal('fetch', fetch)
    const { ask, RESUME_GRACE_MS } = await load()

    ask.ask('Who are you?')
    await vi.advanceTimersByTimeAsync(100)
    setHidden(true)
    await vi.advanceTimersByTimeAsync(10_000)
    setHidden(false)
    await vi.advanceTimersByTimeAsync(RESUME_GRACE_MS - 100)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(ask.turns.value[0]!.status).toBe('streaming')

    await vi.advanceTimersByTimeAsync(100)
    await vi.runAllTimersAsync()
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(ask.turns.value[0]).toMatchObject({ status: 'done', answer: 'Back again' })
    expect(ask.busy.value).toBe(false)
  })

  it('a failure while hidden shows no error: it is sent again when the page is visible', async () => {
    let fail!: (err: unknown) => void
    const fetch = vi
      .fn()
      .mockImplementationOnce(() => new Promise((_, reject) => (fail = reject)))
      .mockResolvedValueOnce(answer('Back again'))
    vi.stubGlobal('fetch', fetch)
    const { ask } = await load()

    ask.ask('Who are you?')
    await vi.advanceTimersByTimeAsync(100)
    setHidden(true)
    fail(new TypeError('Failed to fetch'))
    await vi.advanceTimersByTimeAsync(60_000)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(ask.turns.value[0]!.status).toBe('streaming')

    setHidden(false)
    await vi.runAllTimersAsync()
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(ask.turns.value[0]).toMatchObject({ status: 'done', answer: 'Back again' })
  })

  it('re-sends only once; a second drop shows the error, and Retry still works', async () => {
    const fetch = vi.fn().mockImplementationOnce(hang).mockImplementationOnce(hang).mockResolvedValueOnce(answer('Third time'))
    vi.stubGlobal('fetch', fetch)
    const { ask, RESUME_GRACE_MS } = await load()

    ask.ask('Who are you?')
    for (let i = 0; i < 2; i++) {
      setHidden(true)
      await vi.advanceTimersByTimeAsync(1_000)
      setHidden(false)
      await vi.advanceTimersByTimeAsync(RESUME_GRACE_MS)
    }
    await vi.runAllTimersAsync()
    expect(ask.turns.value[0]).toMatchObject({ status: 'failed', error: 'interrupted' })

    ask.retry()
    await vi.runAllTimersAsync()
    expect(fetch).toHaveBeenCalledTimes(3)
    expect(ask.turns.value[0]).toMatchObject({ status: 'done', answer: 'Third time' })
  })

  it('leaves a stream that keeps going after the page is back alone', async () => {
    let push!: (chunk: string) => void
    let close!: () => void
    const body = new ReadableStream<Uint8Array>({
      start(c) {
        const enc = new TextEncoder()
        push = (s) => c.enqueue(enc.encode(s))
        close = () => c.close()
      },
    })
    const fetch = vi.fn().mockResolvedValue(new Response(body, { headers: { 'Content-Type': 'text/event-stream' } }))
    vi.stubGlobal('fetch', fetch)
    const { ask, RESUME_GRACE_MS } = await load()

    ask.ask('Who are you?')
    await vi.advanceTimersByTimeAsync(10)
    setHidden(true)
    await vi.advanceTimersByTimeAsync(1_000)
    setHidden(false)
    await vi.advanceTimersByTimeAsync(RESUME_GRACE_MS / 2)
    push('event: text\ndata: {"text":"Still here"}\n\n')
    await vi.advanceTimersByTimeAsync(RESUME_GRACE_MS)
    push('event: done\ndata: {"stopReason":"end_turn"}\n\n')
    close()
    await vi.runAllTimersAsync()
    expect(fetch).toHaveBeenCalledOnce()
    expect(ask.turns.value[0]).toMatchObject({ status: 'done', answer: 'Still here' })
  })
})
