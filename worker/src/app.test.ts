import { describe, expect, it, vi } from 'vitest'
import { createApp, type Env } from './app'
import { buildParams, docsLang, MODEL } from './claude'
import { knowledge, thirdPersonZh } from './knowledge'

const ORIGIN = 'https://alien0728.github.io'
const app = createApp()

const env = (extra: Partial<Env> = {}): Env => ({ ALLOWED_ORIGINS: `${ORIGIN},http://localhost:5173`, MOCK: '1', ...extra })

function ask(body: unknown, opts: { origin?: string; env?: Env } = {}) {
  return app.request(
    '/api/ask',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: opts.origin ?? ORIGIN, 'cf-connecting-ip': '1.2.3.4' },
      body: JSON.stringify(body),
    },
    opts.env ?? env(),
  )
}

const question = (content: string, lang = 'en') => ({ lang, messages: [{ role: 'user', content }] })

function parseSse(text: string) {
  return text
    .split('\n\n')
    .filter(Boolean)
    .map((block) => {
      const event = /^event: (.*)$/m.exec(block)?.[1]
      const data = /^data: (.*)$/m.exec(block)?.[1]
      return { event, data: data ? JSON.parse(data) : undefined }
    })
}

describe('POST /api/ask', () => {
  it('streams a mock answer with sources and a done event', async () => {
    const res = await ask(question('What does Khian Meng do?'))
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('text/event-stream')
    expect(res.headers.get('access-control-allow-origin')).toBe(ORIGIN)

    const events = parseSse(await res.text())
    const text = events.filter((e) => e.event === 'text').map((e) => e.data.text).join('')
    expect(text).toContain('mock answer')
    expect(events.filter((e) => e.event === 'source').map((e) => e.data.href)).toEqual(['#about', '#skills'])
    expect(events.at(-1)).toEqual({ event: 'done', data: { stopReason: 'end_turn' } })
  })

  it('refuses origins that are not allowed, before doing any work', async () => {
    const limiter = { limit: vi.fn(async () => ({ success: true })) }
    const res = await ask(question('hi'), { origin: 'https://evil.example', env: env({ IP_LIMITER: limiter }) })
    expect(res.status).toBe(403)
    expect((await res.json()).error.code).toBe('forbidden')
    expect(limiter.limit).not.toHaveBeenCalled()
  })

  it('answers CORS preflight only for allowed origins', async () => {
    const preflight = (origin: string) =>
      app.request(
        '/api/ask',
        { method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' } },
        env(),
      )
    expect((await preflight(ORIGIN)).headers.get('access-control-allow-origin')).toBe(ORIGIN)
    expect((await preflight('https://evil.example')).headers.get('access-control-allow-origin')).toBeNull()
  })

  it('rate limits per visitor and overall', async () => {
    const no = { limit: async () => ({ success: false }) }
    const yes = { limit: async () => ({ success: true }) }

    const perIp = await ask(question('hi'), { env: env({ IP_LIMITER: no, GLOBAL_LIMITER: yes }) })
    expect(perIp.status).toBe(429)
    expect(perIp.headers.get('retry-after')).toBe('60')
    expect((await perIp.json()).error.code).toBe('rate_limited')

    const global = await ask(question('hi'), { env: env({ IP_LIMITER: yes, GLOBAL_LIMITER: no }) })
    expect(global.status).toBe(503)
    expect((await global.json()).error.code).toBe('busy')
  })

  it.each([
    ['a missing language', { messages: [{ role: 'user', content: 'hi' }] }],
    ['no messages', { lang: 'en', messages: [] }],
    ['a conversation that starts with the assistant', { lang: 'en', messages: [{ role: 'assistant', content: 'hi' }] }],
    [
      'two questions in a row',
      { lang: 'en', messages: [{ role: 'user', content: 'a' }, { role: 'user', content: 'b' }] },
    ],
    ['an empty question', question('   ')],
    ['a question that is too long', question('x'.repeat(501))],
    [
      'too many questions',
      {
        lang: 'en',
        messages: Array.from({ length: 13 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: 'x' })),
      },
    ],
  ])('rejects %s', async (_, body) => {
    const res = await ask(body)
    expect(res.status).toBe(400)
    expect((await res.json()).error.code).toBe('bad_request')
  })

  it('accepts a full six-question conversation', async () => {
    const messages = Array.from({ length: 11 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: 'x' }))
    expect((await ask({ lang: 'zh', messages })).status).toBe(200)
  })

  it('returns failures before any output as HTTP errors', async () => {
    const res = await ask(question('/error 429'))
    expect(res.status).toBe(429)
    expect(res.headers.get('retry-after')).toBe('20')
  })

  it('says the service is unavailable when there is no API key and mock mode is off', async () => {
    const res = await ask(question('hi'), { env: env({ MOCK: undefined }) })
    expect(res.status).toBe(503)
    expect((await res.json()).error.code).toBe('unavailable')
  })
})

describe('knowledge', () => {
  it('builds the same documents for both languages from the site content', () => {
    const en = knowledge('en')
    const zh = knowledge('zh')
    expect(en.length).toBe(zh.length)
    expect(en.length).toBeGreaterThan(8)
    for (const doc of [...en, ...zh]) {
      expect(doc.title).not.toBe('')
      expect(doc.text.length).toBeGreaterThan(40)
      expect(doc.href).toMatch(/^#(about|experience|projects|skills|contact)$/)
    }
    expect(en.at(-1)!.text).toContain('gkhianmeng@gmail.com')
    expect(en.some((d) => d.title === 'Experience · Perfso Technology')).toBe(true)
    expect(zh.some((d) => d.title === '经历 · Perfso Technology')).toBe(true)
  })
})

describe('thirdPersonZh', () => {
  it('rewrites 我 as Khian Meng without stray spaces, but keeps 自我', () => {
    expect(thirdPersonZh('前后端基本都由我完成：Vue 支付页面')).toBe('前后端基本都由 Khian Meng 完成：Vue 支付页面')
    expect(thirdPersonZh('我是来自马来西亚新山的前端开发工程师。')).toBe('Khian Meng 是来自马来西亚新山的前端开发工程师。')
    expect(thirdPersonZh('Redis。我也担任过项目经理')).toBe('Redis。Khian Meng 也担任过项目经理')
    expect(thirdPersonZh('能自我恢复的 WebSocket 层')).toBe('能自我恢复的 WebSocket 层')
  })

  it('leaves no first person in the Chinese documents', () => {
    for (const doc of knowledge('zh')) expect(doc.text.replace(/自我/g, '')).not.toContain('我')
  })
})

describe('docsLang', () => {
  const req = (lang: 'en' | 'zh', content: string) => ({ lang, messages: [{ role: 'user' as const, content }] })
  it('answers from the documents in the language of the question', () => {
    expect(docsLang(req('en', 'Khian Meng 会 React 吗？'))).toBe('zh')
    expect(docsLang(req('zh', 'Does Khian Meng know React?'))).toBe('en')
    expect(docsLang(req('zh', '???'))).toBe('zh')
  })
})

describe('buildParams', () => {
  const conversation = {
    lang: 'en' as const,
    messages: [
      { role: 'user' as const, content: 'first' },
      { role: 'assistant' as const, content: 'answer' },
      { role: 'user' as const, content: 'second' },
    ],
  }

  it('puts the documents in the first message with one cache breakpoint after the last', () => {
    const params = buildParams(conversation)
    expect(params.model).toBe(MODEL)
    const first = params.messages[0]!.content as { type: string; cache_control?: unknown }[]
    const docs = first.filter((b) => b.type === 'document')
    expect(docs.length).toBe(knowledge('en').length)
    expect(docs.filter((b) => b.cache_control).length).toBe(1)
    expect(docs.at(-1)!.cache_control).toEqual({ type: 'ephemeral' })
    expect(first.at(-1)).toEqual({ type: 'text', text: 'first' })
    expect(params.messages.slice(1).map((m) => m.content)).toEqual(['answer', 'second'])
  })

  it('keeps the cached prefix identical from one question to the next', () => {
    const a = buildParams({ lang: 'en', messages: [{ role: 'user', content: 'one' }] })
    const b = buildParams(conversation)
    expect(a.system).toBe(b.system)
    const docsOnly = (p: typeof a) => JSON.stringify((p.messages[0]!.content as unknown[]).slice(0, -1))
    expect(docsOnly(a)).toBe(docsOnly(b))
  })
})
