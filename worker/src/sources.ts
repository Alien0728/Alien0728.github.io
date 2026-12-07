// The model ends each answer with "<sources>2, 5</sources>": the numbers of the documents it used.
// This takes that tag out of the streamed text, so visitors only see the answer.

const OPEN = '<sources>'
const CLOSE = '</sources>'

export class SourceSplitter {
  /** Answer text held back because it might be the start of the tag. */
  private pending = ''
  /** Everything after the opening tag, once it has appeared. */
  private tag: string | null = null

  /** Takes the next piece of the model's text and returns the part that is safe to show now. */
  push(chunk: string): string {
    if (this.tag !== null) {
      this.tag += chunk
      return ''
    }
    this.pending += chunk
    const at = this.pending.indexOf(OPEN)
    if (at >= 0) {
      this.tag = this.pending.slice(at + OPEN.length)
      const out = this.pending.slice(0, at)
      this.pending = ''
      return out
    }
    // Hold back the longest tail that could still grow into the opening tag ("<", "<sou", …).
    let keep = Math.min(OPEN.length - 1, this.pending.length)
    while (keep > 0 && !OPEN.startsWith(this.pending.slice(-keep))) keep--
    const out = this.pending.slice(0, this.pending.length - keep)
    this.pending = this.pending.slice(this.pending.length - keep)
    return out
  }

  /** Call when the stream ends: the answer text still held back, and the document numbers listed. */
  finish(): { text: string; numbers: number[] } {
    if (this.tag === null) return { text: this.pending, numbers: [] }
    const inside = this.tag.split(CLOSE)[0]!
    return { text: '', numbers: [...new Set((inside.match(/\d+/g) ?? []).map(Number))] }
  }
}
