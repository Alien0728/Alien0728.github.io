import { computed, ref, watch } from 'vue'
import { useLocale } from '../composables'
import { AskClientError, streamAsk, type ClientErrorCode } from './client'
import { ASK_LIMITS, type AskMessage, type AskSource } from './protocol'

export const ASK_API = (import.meta.env.VITE_ASK_API ?? '').replace(/\/$/, '')

export type TurnStatus =
  | 'streaming'
  | 'done'
  | 'truncated' // hit max_tokens
  | 'refused' // the model declined
  | 'stopped' // the visitor pressed Stop
  | 'failed' // an error; `error` says which

export interface Turn {
  id: number
  question: string
  answer: string
  sources: AskSource[]
  status: TurnStatus
  error?: ClientErrorCode
}

const STORAGE_KEY = 'ask-me'

function load(): Turn[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]') as Turn[]
    // An answer that was streaming when the page reloaded is gone for good.
    return saved.map((t) => (t.status === 'streaming' ? { ...t, status: 'failed', error: 'interrupted' } : t))
  } catch {
    return []
  }
}

// One conversation per tab, shared by every component that uses it.
const turns = ref<Turn[]>(load())
const open = ref(false)
let controller: AbortController | undefined
let nextId = Math.max(0, ...turns.value.map((t) => t.id)) + 1

watch(
  turns,
  (value) => {
    if (value.some((t) => t.status === 'streaming')) return // save once the answer settles
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    } catch {
      /* storage blocked or full: the conversation just won't survive a reload */
    }
  },
  { deep: true },
)

/** Earlier questions and answers to send as context. Turns with no answer are left out. */
function history(before: number): AskMessage[] {
  return turns.value
    .slice(0, before)
    .filter((t) => t.answer.trim() && t.status !== 'streaming')
    .flatMap<AskMessage>((t) => [
      { role: 'user', content: t.question },
      { role: 'assistant', content: t.answer.slice(0, ASK_LIMITS.maxAnswerChars) },
    ])
}

export function useAsk() {
  const { locale } = useLocale()
  const busy = computed(() => turns.value[turns.value.length - 1]?.status === 'streaming')
  const asked = computed(() => turns.value.filter((t) => t.answer.trim() || t.status === 'streaming').length)
  const atLimit = computed(() => asked.value >= ASK_LIMITS.maxTurns)

  async function run(index: number) {
    const turn = turns.value[index]!
    controller = new AbortController()
    try {
      await streamAsk(
        { lang: locale.value, messages: [...history(index), { role: 'user', content: turn.question }] },
        {
          url: `${ASK_API}/api/ask`,
          signal: controller.signal,
          onEvent: (e) => {
            if (e.type === 'text') turn.answer += e.data.text
            else if (e.type === 'source') {
              if (!turn.sources.some((s) => s.doc === e.data.doc)) turn.sources.push(e.data)
            } else if (e.type === 'done') {
              const r = e.data.stopReason
              turn.status = r === 'refusal' ? 'refused' : r === 'max_tokens' ? 'truncated' : 'done'
            }
          },
        },
      )
    } catch (err) {
      const code = err instanceof AskClientError ? err.code : 'server'
      if (code === 'aborted') turn.status = 'stopped'
      else {
        turn.status = 'failed'
        turn.error = code
      }
    } finally {
      controller = undefined
    }
  }

  function ask(question: string) {
    const text = question.trim()
    if (!text || busy.value || atLimit.value || text.length > ASK_LIMITS.maxQuestionChars) return
    turns.value.push({ id: nextId++, question: text, answer: '', sources: [], status: 'streaming' })
    // Read it back from the array: Vue tracks changes made through the reactive proxy.
    void run(turns.value.length - 1)
  }

  /** Asks the last question again after a failure. */
  function retry() {
    const last = turns.value[turns.value.length - 1]
    if (!last || busy.value || last.status !== 'failed') return
    Object.assign(last, { answer: '', sources: [], status: 'streaming', error: undefined })
    void run(turns.value.length - 1)
  }

  function stop() {
    controller?.abort()
  }

  function reset() {
    stop()
    turns.value = []
  }

  return { turns, open, busy, atLimit, ask, retry, stop, reset }
}
