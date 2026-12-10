// Sends a question to the Worker and reads the streamed answer (fetch + ReadableStream + SSE).
// Adapted from https://github.com/Alien0728/ai-chat-demo (src/lib/chat-client.ts).
import type { AskErrorCode, AskEvent, AskRequest, AskError } from './protocol'
import { createSseParser } from './sse-parser'

export type ClientErrorCode =
  | AskErrorCode
  | 'offline' // the browser reports no network
  | 'network' // fetch failed: DNS, CORS, server down
  | 'timeout' // no response, or silence for too long
  | 'interrupted' // the stream ended without a `done` event
  | 'aborted' // the visitor pressed Stop

export class AskClientError extends Error {
  readonly code: ClientErrorCode
  readonly retryAfterMs?: number

  constructor(code: ClientErrorCode, message: string, retryAfterMs?: number) {
    super(message)
    this.name = 'AskClientError'
    this.code = code
    this.retryAfterMs = retryAfterMs
  }
}

type DataEvent = Exclude<AskEvent, { type: 'error' }>
const EVENT_NAMES = new Set(['text', 'source', 'done', 'error'])

export interface StreamAskOptions {
  url: string
  signal?: AbortSignal
  onEvent: (event: DataEvent) => void
  /** Max wait for the response headers. The server sends them once the model starts answering. */
  connectTimeoutMs?: number
  /** Max silence once the answer has started. */
  idleTimeoutMs?: number
}

/** Resolves when the `done` event arrives; rejects with an AskClientError otherwise. */
export async function streamAsk(request: AskRequest, options: StreamAskOptions): Promise<void> {
  const { url, signal, onEvent, connectTimeoutMs = 30_000, idleTimeoutMs = 20_000 } = options

  // No up-front navigator.onLine check: Android Chrome can report false for a while after coming
  // back from the background, and refusing then made every Retry fail without sending anything.
  // It only picks the message once a request has really failed.
  if (signal?.aborted) throw new AskClientError('aborted', 'Stopped.')

  const controller = new AbortController()
  let timedOut = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const arm = (ms: number) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, ms)
  }
  const onAbort = () => controller.abort()
  signal?.addEventListener('abort', onAbort, { once: true })

  const fail = (err: unknown): AskClientError => {
    if (err instanceof AskClientError) return err
    if (timedOut) return new AskClientError('timeout', 'The server took too long.')
    if (signal?.aborted) return new AskClientError('aborted', 'Stopped.')
    if (navigator.onLine === false) return new AskClientError('offline', 'The browser is offline.')
    return new AskClientError('network', 'Could not reach the server.')
  }

  try {
    arm(connectTimeoutMs)
    let response: Response
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify(request),
        signal: controller.signal,
      })
    } catch (err) {
      throw fail(err)
    }

    if (!response.ok) {
      const body = (await response.json().catch(() => undefined)) as { error?: Partial<AskError> } | undefined
      const header = Number(response.headers.get('Retry-After'))
      const retryAfterMs = body?.error?.retryAfterMs ?? (header > 0 ? header * 1000 : undefined)
      const code: AskErrorCode =
        body?.error?.code ?? (response.status === 429 ? 'rate_limited' : response.status >= 500 ? 'server' : 'bad_request')
      throw new AskClientError(code, body?.error?.message ?? `HTTP ${response.status}`, retryAfterMs)
    }
    if (!response.body) throw new AskClientError('server', 'Empty response.')

    let finished = false
    let streamError: AskClientError | undefined
    const parser = createSseParser(({ event, data }) => {
      if (!EVENT_NAMES.has(event) || finished || streamError) return
      let payload: unknown
      try {
        payload = JSON.parse(data)
      } catch {
        return
      }
      if (event === 'error') {
        const e = payload as AskError
        streamError = new AskClientError(e.code, e.message, e.retryAfterMs)
        return
      }
      onEvent({ type: event, data: payload } as DataEvent)
      if (event === 'done') finished = true
    })

    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
    try {
      arm(idleTimeoutMs)
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        arm(idleTimeoutMs)
        parser.feed(value)
        if (finished || streamError) break
      }
    } catch (err) {
      throw fail(err)
    } finally {
      parser.end()
      reader.cancel().catch(() => {})
    }

    if (streamError) throw streamError
    if (!finished) throw new AskClientError('interrupted', 'The answer was cut off.')
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}
