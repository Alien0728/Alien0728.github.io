import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { streamSSE } from 'hono/streaming'
import { ASK_LIMITS, type AskEvent, type AskRequest } from '../../src/ask/protocol'
import { streamClaude } from './claude'
import { AskFailure, toFailure } from './errors'
import { streamMock } from './mock'

interface RateLimit {
  limit(options: { key: string }): Promise<{ success: boolean }>
}

export interface Env {
  ANTHROPIC_API_KEY?: string
  /** Comma-separated origins allowed to call /api/ask. */
  ALLOWED_ORIGINS?: string
  /** "1" answers with canned text instead of calling Claude. */
  MOCK?: string
  IP_LIMITER?: RateLimit
  GLOBAL_LIMITER?: RateLimit
}

const MAX_BODY_BYTES = 16 * 1024

function allowedOrigins(env: Env): string[] {
  return (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)
}

export function validate(body: unknown): AskRequest | string {
  if (!body || typeof body !== 'object') return 'Body must be a JSON object.'
  const { lang, messages } = body as Partial<AskRequest>
  if (lang !== 'en' && lang !== 'zh') return '`lang` must be "en" or "zh".'
  if (!Array.isArray(messages) || messages.length === 0) return '`messages` must be a non-empty array.'
  if (messages.length > ASK_LIMITS.maxTurns * 2 - 1) return `At most ${ASK_LIMITS.maxTurns} questions per conversation.`

  const clean: AskRequest['messages'] = []
  for (const [i, m] of messages.entries()) {
    const role = i % 2 === 0 ? 'user' : 'assistant'
    if (!m || m.role !== role || typeof m.content !== 'string') return `Message ${i} must be a ${role} message with text.`
    const text = m.content.trim()
    const max = role === 'user' ? ASK_LIMITS.maxQuestionChars : ASK_LIMITS.maxAnswerChars
    if (!text) return `Message ${i} is empty.`
    if (text.length > max) return `Message ${i} is longer than ${max} characters.`
    clean.push({ role, content: text })
  }
  if (clean.at(-1)!.role !== 'user') return 'The last message must be the question.'
  return { lang, messages: clean }
}

function errorResponse(failure: AskFailure) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (failure.retryAfterMs) headers['Retry-After'] = String(Math.ceil(failure.retryAfterMs / 1000))
  return new Response(JSON.stringify({ error: failure.toWire() }), { status: failure.status, headers })
}

export function createApp() {
  const app = new Hono<{ Bindings: Env }>()

  app.get('/', (c) => c.text('ask-me: POST /api/ask'))

  app.use('/api/*', async (c, next) =>
    cors({
      origin: (origin) => (allowedOrigins(c.env).includes(origin) ? origin : null),
      allowMethods: ['POST'],
      allowHeaders: ['Content-Type'],
      exposeHeaders: ['Retry-After'],
      maxAge: 86_400,
    })(c, next),
  )

  app.post('/api/ask', async (c) => {
    // CORS only stops a browser from reading the answer; the request (and its cost) would still
    // happen. Refuse other origins before doing any work.
    if (!allowedOrigins(c.env).includes(c.req.header('origin') ?? '')) {
      return errorResponse(new AskFailure(403, 'forbidden', 'This origin may not use the assistant.'))
    }

    const ip = c.req.header('cf-connecting-ip') ?? 'unknown'
    const [perIp, global] = await Promise.all([
      c.env.IP_LIMITER?.limit({ key: ip }),
      c.env.GLOBAL_LIMITER?.limit({ key: 'all' }),
    ])
    if (perIp?.success === false) {
      return errorResponse(new AskFailure(429, 'rate_limited', 'Too many questions from this address.', 60_000))
    }
    if (global?.success === false) {
      return errorResponse(new AskFailure(503, 'busy', 'Too many questions right now.', 60_000))
    }

    // Checked on the body itself: a chunked request has no Content-Length to trust.
    const raw = await c.req.text()
    if (raw.length > MAX_BODY_BYTES) {
      return errorResponse(new AskFailure(413, 'bad_request', 'Request is too large.'))
    }
    let body: unknown = null
    try {
      body = JSON.parse(raw)
    } catch {
      /* validate() reports it */
    }
    const parsed = validate(body)
    if (typeof parsed === 'string') return errorResponse(new AskFailure(400, 'bad_request', parsed))

    const mock = c.env.MOCK === '1'
    const apiKey = c.env.ANTHROPIC_API_KEY
    if (!mock && !apiKey) {
      return errorResponse(new AskFailure(503, 'unavailable', 'ANTHROPIC_API_KEY is not set.'))
    }

    const abort = new AbortController()
    const events = mock ? streamMock(parsed, abort.signal) : streamClaude(parsed, apiKey!, abort.signal)

    // Wait for the first event before picking the status: a failure before any output
    // (rate limit, overload, bad key) becomes a normal HTTP error.
    let first: IteratorResult<AskEvent>
    try {
      first = await events.next()
    } catch (err) {
      const failure = toFailure(err)
      console.error(JSON.stringify({ error: failure.code, message: failure.message }))
      return errorResponse(failure)
    }

    c.header('Cache-Control', 'no-cache, no-transform')
    return streamSSE(c, async (stream) => {
      stream.onAbort(() => abort.abort())
      const send = (e: AskEvent) => stream.writeSSE({ event: e.type, data: JSON.stringify(e.data) })
      try {
        for (let next = first; !next.done; next = await events.next()) await send(next.value)
      } catch (err) {
        if (!abort.signal.aborted) {
          const failure = toFailure(err)
          console.error(JSON.stringify({ error: failure.code, message: failure.message }))
          await send({ type: 'error', data: failure.toWire() })
        }
      }
    })
  })

  return app
}
