import Anthropic from '@anthropic-ai/sdk'
import type { DocumentBlockParam, MessageParam } from '@anthropic-ai/sdk/resources/messages/messages'
import type { AskEvent, AskLang, AskRequest, AskStopReason } from '../../src/ask/protocol'
import { toFailure } from './errors'
import { knowledge, NAME } from './knowledge'
import { systemPrompt } from './prompt'

export const MODEL = 'claude-haiku-5-5'

/**
 * Which language's documents to answer from: the language of the latest question, so the model
 * never has to translate quoted text. Falls back to the page language.
 */
export function docsLang(req: AskRequest): AskLang {
  const question = req.messages[req.messages.length - 1]!.content
  if (/[\u3400-\u9fff]/.test(question)) return 'zh'
  if (/[a-z]{2,}/i.test(question)) return 'en'
  return req.lang
}

const CONTEXT: Record<AskLang, string> = {
  en: "A section of Khian Meng's website.",
  zh: `${NAME.zh}（Khian Meng）个人网站的一个板块。`,
}

/**
 * Builds the Messages API request. The documents go at the start of the first user message with a
 * cache breakpoint after the last one, so the system prompt and documents are cached together and
 * every later question in any conversation (with the same page and question language) reads them
 * from the cache.
 */
export function buildParams(req: AskRequest) {
  const lang = docsLang(req)
  const docs = knowledge(lang)
  const documents: DocumentBlockParam[] = docs.map((d, i) => ({
    type: 'document',
    source: { type: 'text', media_type: 'text/plain', data: d.text },
    title: d.title,
    context: CONTEXT[lang],
    citations: { enabled: true },
    ...(i === docs.length - 1 && { cache_control: { type: 'ephemeral' as const } }),
  }))

  const messages: MessageParam[] = req.messages.map((m, i) =>
    i === 0 ? { role: 'user', content: [...documents, { type: 'text', text: m.content }] } : { role: m.role, content: m.content },
  )

  return {
    model: MODEL,
    // Includes the model's thinking. Answers are a few sentences, so this is plenty.
    max_tokens: 2048,
    system: systemPrompt(req.lang),
    messages,
    // Haiku 5.5 thinks by default; low effort keeps simple factual answers quick.
    output_config: { effort: 'low' as const },
  }
}

function stopReason(reason: string | null): AskStopReason {
  return reason === 'end_turn' || reason === 'max_tokens' || reason === 'refusal' ? reason : 'other'
}

// One client per Worker instance, reused across requests (and its connection pool with it).
let cached: { apiKey: string; client: Anthropic } | undefined
function clientFor(apiKey: string): Anthropic {
  if (cached?.apiKey !== apiKey) cached = { apiKey, client: new Anthropic({ apiKey, maxRetries: 1, timeout: 60_000 }) }
  return cached.client
}

export async function* streamClaude(req: AskRequest, apiKey: string, signal: AbortSignal): AsyncGenerator<AskEvent> {
  const client = clientFor(apiKey)
  const docs = knowledge(docsLang(req))
  const cited = new Set<number>()

  try {
    const stream = client.messages.stream(buildParams(req), { signal })

    for await (const event of stream) {
      if (event.type !== 'content_block_delta') continue
      const delta = event.delta
      if (delta.type === 'text_delta') {
        yield { type: 'text', data: { text: delta.text } }
      } else if (delta.type === 'citations_delta' && delta.citation.type === 'char_location') {
        const doc = delta.citation.document_index
        const source = docs[doc]
        if (source && !cited.has(doc)) {
          cited.add(doc)
          yield { type: 'source', data: { doc, title: source.title, href: source.href } }
        }
      }
    }

    const final = await stream.finalMessage()
    const u = final.usage
    // Shows up in the Worker's logs: enough to watch cost and cache hits.
    console.log(
      JSON.stringify({
        lang: req.lang,
        turns: Math.ceil(req.messages.length / 2),
        stop: final.stop_reason,
        refusal: final.stop_reason === 'refusal' ? (final.stop_details?.category ?? null) : undefined,
        input: u.input_tokens,
        cacheRead: u.cache_read_input_tokens ?? 0,
        cacheWrite: u.cache_creation_input_tokens ?? 0,
        output: u.output_tokens,
      }),
    )
    yield { type: 'done', data: { stopReason: stopReason(final.stop_reason) } }
  } catch (err) {
    if (err instanceof Anthropic.APIUserAbortError || signal.aborted) return
    throw toFailure(err)
  }
}
