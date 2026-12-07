import Anthropic from '@anthropic-ai/sdk'
import type { AskError, AskErrorCode } from '../../src/ask/protocol'

/** A failure with the HTTP status to use when it happens before any output. */
export class AskFailure extends Error {
  readonly status: number
  readonly code: AskErrorCode
  readonly retryAfterMs?: number

  constructor(status: number, code: AskErrorCode, message: string, retryAfterMs?: number) {
    super(message)
    this.name = 'AskFailure'
    this.status = status
    this.code = code
    this.retryAfterMs = retryAfterMs
  }

  toWire(): AskError {
    return {
      code: this.code,
      message: this.message,
      ...(this.retryAfterMs !== undefined && { retryAfterMs: this.retryAfterMs }),
    }
  }
}

export function toFailure(err: unknown): AskFailure {
  if (err instanceof AskFailure) return err
  if (err instanceof Anthropic.RateLimitError) {
    const seconds = Number(err.headers?.get('retry-after'))
    const retryAfterMs = Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : 30_000
    return new AskFailure(503, 'busy', 'The model service is rate limited.', retryAfterMs)
  }
  if (err instanceof Anthropic.InternalServerError) {
    return err.status === 529
      ? new AskFailure(503, 'busy', 'The model service is overloaded.', 15_000)
      : new AskFailure(502, 'unavailable', 'The model service had an error.')
  }
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
    return new AskFailure(502, 'unavailable', 'The API key is missing, invalid or has no access.')
  }
  if (err instanceof Anthropic.BadRequestError) {
    return new AskFailure(502, 'server', `The model service rejected the request: ${err.message}`)
  }
  if (err instanceof Anthropic.APIConnectionError) {
    return new AskFailure(502, 'unavailable', 'Could not reach the model service.')
  }
  if (err instanceof Anthropic.APIError) {
    return new AskFailure(502, 'server', err.message)
  }
  return new AskFailure(500, 'server', err instanceof Error ? err.message : 'Unexpected error.')
}
