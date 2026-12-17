// Experience points mark their key phrases with **double asterisks**. The page shows them in bold;
// the assistant's knowledge gets the plain text.

export interface Segment {
  text: string
  strong: boolean
}

const MARK = /\*\*(.+?)\*\*/g

/** Splits a point into plain and emphasised runs, in order. Text without marks is one plain run. */
export function emphasis(text: string): Segment[] {
  const out: Segment[] = []
  let last = 0
  for (const m of text.matchAll(MARK)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), strong: false })
    out.push({ text: m[1]!, strong: true })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ text: text.slice(last), strong: false })
  return out
}

/** The point without its marks. */
export const plain = (text: string) => text.replace(MARK, '$1')
