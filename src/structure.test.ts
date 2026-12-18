// Keeps the page built from components: App.vue only composes, each area of the page is one
// component that owns its markup and styles, and style.css holds only tokens, base styles and the
// shared building blocks listed below. See AGENTS.md and "Structure" in the README.
import { describe, expect, it } from 'vitest'
import { content } from './content'

const sources = import.meta.glob<string>(['./App.vue', './style.css', './components/**/*.vue'], {
  query: '?raw',
  import: 'default',
  eager: true,
})
const read = (path: string) => {
  const text = sources[`./${path}`]
  if (text === undefined) throw new Error(`not found: ${path}`)
  return text
}
const files = Object.keys(sources).map((k) => k.slice(2))

const SECTIONS_DIR = 'components/sections/'
const sectionFiles = files.filter((f) => f.startsWith(SECTIONS_DIR) && f.endsWith('Section.vue'))
const allComponents = files.filter((f) => f.startsWith('components/'))

/** Classes style.css may style: used across several components. Add one here only on purpose. */
const SHARED_CLASSES = [
  'btn', 'btn--ghost', 'btn--primary', 'card', 'chart', 'container', 'eyebrow', 'icon-btn',
  'is-visible', 'reveal', 'section', 'section--alt', 'section__intro', 'section__title', 'sr-only',
  'tags', 'tags--lg',
]

/**
 * Components allowed an unscoped <style>, with the class prefix they must keep to.
 * AskPanel renders sanitized Markdown with v-html, which scoped styles can't reach.
 */
const UNSCOPED_STYLES: Record<string, string> = {
  'components/AskMe.vue': 'ask-',
  'components/AskPanel.vue': 'ask-',
}

const stripComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '')
const template = (sfc: string) => stripComments(/<template>([\s\S]*)<\/template>/.exec(sfc)?.[1] ?? '')
/** Static id="…" attributes (bound :id ones are left out). */
const staticIds = (tpl: string) => [...tpl.matchAll(/\sid="([\w-]+)"/g)].map((m) => m[1]!)
const classSelectors = (css: string) => [...stripComments(css).matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((m) => m[1]!)

describe('page structure', () => {
  it('App.vue only composes components, with no markup or styles of its own', () => {
    const app = read('App.vue')
    expect(app).not.toMatch(/<style/)
    const tags = [...template(app).matchAll(/<([a-zA-Z][\w-]*)/g)].map((m) => m[1]!)
    const html = tags.filter((t) => !/^[A-Z]/.test(t) && t !== 'main')
    expect(html, 'move this markup into a component').toEqual([])
  })

  it('each section component is one <section> with one link target, used once in App.vue', () => {
    const app = template(read('App.vue'))
    for (const file of sectionFiles) {
      const root = template(read(file)).trim()
      expect(root, file).toMatch(/^<section[\s>][\s\S]*<\/section>$/)
      expect(root.match(/<section[\s>]/g), `${file}: one section per component`).toHaveLength(1)
      // The id links point at: on the <section>, or on the one element inside it the link is about.
      expect(staticIds(root), `${file}: one static id`).toHaveLength(1)
      const name = file.slice(SECTIONS_DIR.length, -'.vue'.length)
      expect(app.match(new RegExp(`<${name}\\b`, 'g')), `${name} in App.vue`).toHaveLength(1)
    }
  })

  it('every nav link has exactly one section component', () => {
    const ids = sectionFiles.flatMap((f) => staticIds(template(read(f))))
    for (const locale of Object.values(content)) {
      for (const { id } of locale.nav) expect(ids.filter((x) => x === id), `#${id}`).toHaveLength(1)
    }
  })

  it('components keep their styles scoped', () => {
    for (const file of allComponents) {
      const blocks = [...read(file).matchAll(/<style([^>]*)>([\s\S]*?)<\/style>/g)]
      for (const [, attrs = '', css = ''] of blocks) {
        if (/\bscoped\b/.test(attrs)) continue
        const prefix = UNSCOPED_STYLES[file]
        if (prefix === undefined) expect.fail(`${file}: use <style scoped>`)
        const foreign = classSelectors(css).filter((c) => !c.startsWith(prefix) && !c.startsWith('is-') && c !== 'sr-only')
        expect(foreign, `${file}: unscoped classes must start with ${prefix}`).toEqual([])
      }
    }
  })

  it('style.css styles only the shared classes; the rest belongs in its component', () => {
    const css = read('style.css')
    expect(css, 'style.css read as empty: check test.css in vite.config.ts').toContain('.section {')
    const extra = [...new Set(classSelectors(css))].filter((c) => !SHARED_CLASSES.includes(c))
    expect(extra, 'move these rules into the component that uses them').toEqual([])
  })
})
