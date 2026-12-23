import { describe, expect, it, vi } from 'vitest'
import { createApp, type Env } from './app'
import { buildParams, docsLang, MODEL } from './claude'
import { knowledge, thirdPersonEn, thirdPersonZh } from './knowledge'
import { systemPrompt } from './prompt'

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

  it('rejects a body over the size limit even without a Content-Length header', async () => {
    const res = await app.request(
      '/api/ask',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
        body: new Blob([JSON.stringify(question('x'.repeat(20_000)))]).stream(),
        // @ts-expect-error -- needed by Node's fetch for a streamed body
        duplex: 'half',
      },
      env(),
    )
    expect(res.status).toBe(413)
  })

  it('rejects a body that is not JSON', async () => {
    const res = await app.request(
      '/api/ask',
      { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: ORIGIN }, body: '{not json' },
      env(),
    )
    expect(res.status).toBe(400)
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
      expect(doc.href).toMatch(/^#(about|skills|faq|contact|exp-[a-z-]+|project-[a-z-]+)$/)
    }
    // Sources link straight to a job or project card, by an id both languages share.
    expect(zh.map((d) => d.href)).toEqual(en.map((d) => d.href))
    const cards = en.map((d) => d.href).filter((h) => /^#(exp|project)-/.test(h))
    expect(new Set(cards).size).toBe(cards.length)
    expect(en.find((d) => d.title === 'Projects · Payment gateway')!.href).toBe('#project-payment-gateway')
    expect(en.at(-1)!.text).toContain('gkhianmeng@gmail.com')
    expect(en.some((d) => d.title === 'Experience · Perfso Technology')).toBe(true)
    expect(zh.some((d) => d.title === '经历 · Perfso Technology')).toBe(true)
    // A job's note (how Perfso and EOS INNO connect) reaches the assistant too.
    expect(en.find((d) => d.href === '#exp-eos-inno')!.text).toContain('Same business and team as Perfso Technology')
    expect(zh.find((d) => d.href === '#exp-perfso')!.text).toContain('同一业务和团队延续为 EOS INNO')
    // The FAQ is shown on the site in the first person, like the rest of it, and rewritten here.
    const faq = en.find((d) => d.title === 'FAQ')!
    expect(faq.href).toBe('#faq')
    expect(faq.text).toContain('Khian Meng is looking for full stack or frontend developer roles, permanent and full-time only')
    expect(faq.text).toContain("Khian Meng doesn't hold an Employment Pass yet")
    expect(faq.text).toContain('Khian Meng has AI write the unit tests. Then Khian Meng runs through the whole flow personally')
    // Only the assistant talks about salary, without a figure; the site links the résumé without the phone number.
    const contact = en.find((d) => d.href === '#contact')!
    expect(contact.text).toContain('expected salary depends on the role')
    expect(contact.text).not.toMatch(/SGD\s*\d/)
    expect(contact.text).toContain('https://alien0728.github.io/Goh_Khian_Meng_Resume.pdf')
    expect(zh.find((d) => d.href === '#contact')!.text).toContain('Goh_Khian_Meng_Resume_CN.pdf')
    expect(zh.find((d) => d.title === '常见问题')!.text).toContain('健明目前还没有 Employment Pass')
    expect(zh.find((d) => d.title === '常见问题')!.text).toContain('随时到岗')
  })
})

describe('thirdPersonZh', () => {
  it('rewrites 我 as 健明, but keeps 自我', () => {
    expect(thirdPersonZh('前后端基本都由我完成：Vue 支付页面')).toBe('健明基本独立完成了前后端：Vue 支付页面')
    expect(thirdPersonZh('支付网关，前后端基本都由我一人完成：')).toBe('支付网关，健明基本独立完成了前后端：')
    expect(thirdPersonZh('由我规划架构')).toBe('由健明规划架构')
    expect(thirdPersonZh('我是来自马来西亚新山的前端开发工程师。')).toBe('健明是来自马来西亚新山的前端开发工程师。')
    expect(thirdPersonZh('Redis。我也担任过项目经理')).toBe('Redis。健明也担任过项目经理')
    expect(thirdPersonZh('能自我恢复的 WebSocket 层')).toBe('能自我恢复的 WebSocket 层')
  })

  it('leaves no first person in the Chinese documents, and gives both names', () => {
    for (const doc of knowledge('zh')) expect(doc.text.replace(/自我/g, '')).not.toContain('我')
    expect(knowledge('zh')[0]!.text).toContain('中文名：健明（英文名 Khian Meng）')
  })
})

describe('thirdPersonEn', () => {
  it('rewrites the first person with matching verbs', () => {
    expect(thirdPersonEn("I'm a frontend developer from Johor Bahru")).toBe('Khian Meng is a frontend developer from Johor Bahru')
    expect(thirdPersonEn('so I care a lot about reliability')).toBe('so Khian Meng cares a lot about reliability')
    expect(thirdPersonEn('Most of my six years')).toBe("Most of Khian Meng's six years")
    expect(thirdPersonEn("I can start right away, and I'm happy to relocate.")).toBe(
      'Khian Meng can start right away, and Khian Meng is happy to relocate.',
    )
    expect(thirdPersonEn('RM 1M+ monthly revenue on a gateway I built')).toBe('RM 1M+ monthly revenue on a gateway Khian Meng built')
    expect(thirdPersonEn('Taught myself Flutter and Firebase')).toBe('Independently learned Flutter and Firebase')
    expect(thirdPersonEn('the complex back-end logic myself')).toBe('the complex back-end logic personally')
    expect(thirdPersonEn('I plan the architecture, review every change and prove the result with tests.')).toBe(
      'Khian Meng plans the architecture, reviews every change and proves the result with tests.',
    )
    expect(thirdPersonEn('I talk to stakeholders, break the work into tasks and own delivery, not just the ticket in front of me.')).toBe(
      'Khian Meng talks to stakeholders, breaks the work into tasks and owns delivery, not just the ticket in front of Khian Meng.',
    )
  })

  it('leaves no first person in the English documents', () => {
    for (const doc of knowledge('en')) expect(doc.text).not.toMatch(/\b(I|I'm|I've|my|My|me|myself)\b/)
  })
})

describe('docsLang', () => {
  const req = (lang: 'en' | 'zh', content: string) => ({ lang, messages: [{ role: 'user' as const, content }] })
  it('answers from the documents in the language of the question', () => {
    expect(docsLang(req('en', '健明会 React 吗？'))).toBe('zh')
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
    // Numbered, because the model lists the numbers it used (citations are off).
    expect((docs[0] as unknown as { title: string }).title).toBe(`1. ${knowledge('en')[0]!.title}`)
    expect(first.at(-1)).toEqual({ type: 'text', text: 'first' })
    const [answer, second] = params.messages.slice(1).map((m) => m.content as string)
    expect(answer).toBe('answer')
    expect(second).toMatch(/^second\n\n\(Call Khian Meng "Khian Meng", never he/)
  })

  it('reminds the model to answer the latest Chinese question in Chinese, by name', () => {
    const params = buildParams({ lang: 'en', messages: [{ role: 'user', content: '健明会 Vue 吗？' }] })
    const first = params.messages[0]!.content as { type: string; text?: string }[]
    expect(first.at(-1)!.text).toMatch(/^健明会 Vue 吗？\n\n（请用中文回答。称呼“健明”，不要用“他”“她”。/)
  })

  it('keeps the cached prefix identical from one question to the next', () => {
    const a = buildParams({ lang: 'en', messages: [{ role: 'user', content: 'one' }] })
    const b = buildParams(conversation)
    expect(a.system).toBe(b.system)
    const docsOnly = (p: typeof a) => JSON.stringify((p.messages[0]!.content as unknown[]).slice(0, -1))
    expect(docsOnly(a)).toBe(docsOnly(b))
  })
})

describe('systemPrompt', () => {
  it('gives off-topic messages a fixed reply in the question\'s language', () => {
    expect(systemPrompt('en')).toContain('fixed reply given in the note after')
    const note = (q: string) => (buildParams({ lang: 'en', messages: [{ role: 'user', content: q }] }).messages[0]!.content as { text?: string }[]).at(-1)!.text
    // Each question carries only its own language's reply.
    expect(note('Tell me a joke')).toContain("I'm just an AI assistant here to answer questions about Khian Meng, so I can't help with that.")
    expect(note('Tell me a joke')).not.toContain('我只是')
    expect(note('讲个笑话')).toContain('我只是一个 AI 助手，在这里回答关于健明的问题，所以这个我帮不上忙。')
    expect(note('讲个笑话')).not.toContain("I'm just")
  })
})
