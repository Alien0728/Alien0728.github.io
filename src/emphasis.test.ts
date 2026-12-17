import { describe, expect, it } from 'vitest'
import { content } from './content'
import { emphasis, plain } from './emphasis'

describe('emphasis', () => {
  it('splits marked phrases into strong runs', () => {
    expect(emphasis('Built a **payment gateway** in **Vue**.')).toEqual([
      { text: 'Built a ', strong: false },
      { text: 'payment gateway', strong: true },
      { text: ' in ', strong: false },
      { text: 'Vue', strong: true },
      { text: '.', strong: false },
    ])
  })

  it('leaves text without marks as one plain run', () => {
    expect(emphasis('No marks here')).toEqual([{ text: 'No marks here', strong: false }])
  })

  it('strips the marks for plain text', () => {
    expect(plain('**HLS (m3u8)** streaming')).toBe('HLS (m3u8) streaming')
  })

  it('leaves no stray asterisks in any experience point', () => {
    for (const lang of Object.values(content)) {
      for (const job of lang.experience.jobs) {
        for (const pt of job.points) expect(plain(pt)).not.toContain('*')
      }
    }
  })
})
