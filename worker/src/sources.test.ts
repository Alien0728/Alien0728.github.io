import { describe, expect, it } from 'vitest'
import { SourceSplitter } from './sources'

/** Feeds the chunks in order and returns what visitors would see plus the listed numbers. */
function run(chunks: string[]) {
  const s = new SourceSplitter()
  let shown = chunks.map((c) => s.push(c)).join('')
  const end = s.finish()
  shown += end.text
  return { shown, numbers: end.numbers }
}

describe('SourceSplitter', () => {
  it('removes the sources line and returns its numbers', () => {
    expect(run(['Khian Meng uses Vue 3.\n\n<sources>2, 5</sources>'])).toEqual({
      shown: 'Khian Meng uses Vue 3.\n\n',
      numbers: [2, 5],
    })
  })

  it('finds the tag when it is split across chunks', () => {
    expect(run(['Yes.', '\n<so', 'urc', 'es>3,', '3, 7</sour', 'ces>'])).toEqual({ shown: 'Yes.\n', numbers: [3, 7] })
  })

  it('shows text that only looked like the start of the tag', () => {
    expect(run(['a <', 'b and <s', 'trong> c'])).toEqual({ shown: 'a <b and <strong> c', numbers: [] })
  })

  it('keeps an answer without a sources line whole', () => {
    expect(run(['No sources here', ' <'])).toEqual({ shown: 'No sources here <', numbers: [] })
  })

  it('returns no numbers for an empty or unclosed list', () => {
    expect(run(['Off topic.<sources></sources>'])).toEqual({ shown: 'Off topic.', numbers: [] })
    expect(run(['Cut off <sources>4'])).toEqual({ shown: 'Cut off ', numbers: [4] })
  })
})
