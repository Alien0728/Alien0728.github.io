// The contract between the "Ask about me" widget and the Cloudflare Worker in /worker.
// Both sides import this file, so change them together.

export type AskLang = 'en' | 'zh'

export interface AskMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface AskRequest {
  lang: AskLang
  /** The whole conversation so far, oldest first, ending with the visitor's new question. */
  messages: AskMessage[]
}

export const ASK_LIMITS = {
  /** Questions per conversation. */
  maxTurns: 6,
  /** Characters per visitor message. */
  maxQuestionChars: 500,
  /** Characters per assistant message sent back as history. */
  maxAnswerChars: 4000,
} as const

export type AskErrorCode =
  | 'bad_request' // the request itself is wrong
  | 'forbidden' // the page's origin is not allowed
  | 'rate_limited' // this visitor asked too often
  | 'busy' // the model service is overloaded or rate limited
  | 'unavailable' // the service is misconfigured or unreachable
  | 'server' // anything else

export interface AskError {
  code: AskErrorCode
  /** For logs and debugging. The widget shows its own localized text for each code. */
  message: string
  retryAfterMs?: number
}

/** A section of the site that the answer cites. `doc` is the index of the source document. */
export interface AskSource {
  doc: number
  title: string
  href: string
}

export type AskStopReason = 'end_turn' | 'max_tokens' | 'refusal' | 'other'

export type AskEvent =
  | { type: 'text'; data: { text: string } }
  | { type: 'source'; data: AskSource }
  | { type: 'done'; data: { stopReason: AskStopReason } }
  | { type: 'error'; data: AskError }
