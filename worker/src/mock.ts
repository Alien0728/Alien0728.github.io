// A stand-in for Claude, used when MOCK=1: for local development and tests, at no cost.
// Put one of these in a question to try the error states:
//   /error 429   the visitor is rate limited      /error 503   the model service is busy
//   /refuse      the model declines mid-answer    /drop        the stream ends without `done`
import type { AskEvent, AskRequest } from '../../src/ask/protocol'
import { AskFailure } from './errors'
import { knowledge } from './knowledge'

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason)
    const onAbort = () => (clearTimeout(timer), reject(signal.reason))
    const timer = setTimeout(() => (signal.removeEventListener('abort', onAbort), resolve()), ms)
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

const ANSWERS = {
  en: 'This is a **mock answer**: the server runs without an API key. With the real model, the answer comes from the sections of this site, for example:\n\n- 6+ years of frontend work, mostly in fintech\n- Vue 3 + TypeScript, with PHP on the back end\n\nAsk another question to see the conversation continue.',
  zh: '这是**模拟回答**：服务器没有配置 API key。接入真实模型后，回答会来自这个网站的各个板块，例如：\n\n- 6 年多前端经验，主要在金融科技行业\n- Vue 3 + TypeScript，后端用 PHP\n\n再问一个问题，看看对话怎么继续。',
}

export async function* streamMock(req: AskRequest, signal: AbortSignal): AsyncGenerator<AskEvent> {
  const question = req.messages.at(-1)!.content
  if (question.includes('/error 429')) throw new AskFailure(429, 'rate_limited', 'Mock rate limit.', 20_000)
  if (question.includes('/error 503')) throw new AskFailure(503, 'busy', 'Mock overload.', 5_000)

  await sleep(400, signal)
  const docs = knowledge(req.lang)
  const answer = ANSWERS[req.lang]
  const refuse = question.includes('/refuse')
  const drop = question.includes('/drop')
  const stopAt = refuse || drop ? Math.floor(answer.length / 3) : answer.length

  for (let i = 0; i < stopAt; i += 6) {
    yield { type: 'text', data: { text: answer.slice(i, Math.min(i + 6, stopAt)) } }
    await sleep(25, signal)
    if (i === 42) {
      for (const doc of [0, docs.findIndex((d) => d.href === '#skills')]) {
        yield { type: 'source', data: { doc, title: docs[doc]!.title, href: docs[doc]!.href } }
      }
    }
  }
  if (drop) return
  yield { type: 'done', data: { stopReason: refuse ? 'refusal' : 'end_turn' } }
}
