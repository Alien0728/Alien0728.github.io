// Turns the website's own text (src/content.ts) into the documents the assistant answers from.
// The site and the assistant share one source, so editing the site updates the answers too.
import { content, links } from '../../src/content'
import type { AskLang } from '../../src/ask/protocol'
import { plain } from '../../src/emphasis'
import { ASSISTANT_ONLY } from './assistant-only'

export interface KnowledgeDoc {
  /** Shown to visitors as the source of an answer, e.g. "Experience · Perfso Technology". */
  title: string
  /** Where the source links to on the site: the job or project card itself, or a whole section. */
  href: string
  text: string
}

const lines = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join('\n')
const bullets = (items: string[]) => items.map((i) => `- ${i}`).join('\n')

/** What the assistant calls Khian Meng in each language. */
export const NAME: Record<AskLang, string> = { en: 'Khian Meng', zh: '健明' }

// The site speaks in the first person ("I", "我"). The model copies wording from the documents, so
// they are rewritten in the third person here, or answers come out as "I built…".

/** "我是…" becomes "健明是…". "自我恢复" (self-healing) is not a pronoun. */
export function thirdPersonZh(text: string): string {
  return (
    text
      // "前后端基本都由我完成" has no subject, so a plain swap makes the model add one and write
      // "健明前后端基本都由健明完成". Put the name first instead.
      .replace(/前后端基本都由我(?:一人)?完成/g, `${NAME.zh}基本独立完成了前后端`)
      .replace(/(?<!自)我/g, NAME.zh)
  )
}

// Present-tense verbs that follow "I" on the site, including ones joined by "," or "and"
// ("I plan the architecture, review every change and prove…"). Past tense and "can" need no change.
const PRESENT: Record<string, string> = {
  build: 'builds',
  care: 'cares',
  talk: 'talks',
  use: 'uses',
  plan: 'plans',
  work: 'works',
  break: 'breaks',
  own: 'owns',
  review: 'reviews',
  prove: 'proves',
  write: 'writes',
  have: 'has',
  run: 'runs',
  check: 'checks',
}

/** "I plan X, review Y and prove Z" becomes "Khian Meng plans X, reviews Y and proves Z". */
function conjugate(sentence: string): string {
  const m = /\bI (\w+)/.exec(sentence)
  if (!m || !PRESENT[m[1]!]) return sentence
  const after = sentence
    .slice(m.index + m[0].length)
    .replace(/(, | and )(\w+)\b/g, (all, sep: string, word: string) => (PRESENT[word] ? sep + PRESENT[word] : all))
  return `${sentence.slice(0, m.index)}${NAME.en} ${PRESENT[m[1]!]}${after}`
}

/** "I'm a frontend developer" becomes "Khian Meng is a frontend developer", and so on. */
export function thirdPersonEn(text: string): string {
  const n = NAME.en
  return text
    .split(/(?<=[.!?\n])/)
    .map(conjugate)
    .join('')
    .replace(/\bTaught myself\b/g, 'Independently learned')
    .replace(/\bI don't\b/g, `${n} doesn't`)
    .replace(/\bI'm\b/g, `${n} is`)
    .replace(/\bI've\b/g, `${n} has`)
    .replace(/\bI'd\b/g, `${n} would`)
    .replace(/\bI\b/g, n)
    .replace(/\b[Mm]y\b/g, `${n}'s`)
    .replace(/\bmyself\b/g, 'personally')
    .replace(/\bme\b/g, n)
}

function build(lang: AskLang): KnowledgeDoc[] {
  const t = content[lang]
  const section = (id: string) => t.nav.find((n) => n.id === id)?.label ?? id
  const zh = lang === 'zh'

  const profile: KnowledgeDoc = {
    title: section('about'),
    href: '#about',
    text: lines(
      `${t.hero.name}: ${t.hero.role}`,
      zh && `中文名：${NAME.zh}（英文名 ${NAME.en}）`,
      t.hero.status,
      t.hero.tagline,
      '',
      ...t.hero.stats.map((s) => `${s.value} ${s.label}`),
      '',
      ...t.about.body,
      '',
      ...t.about.facts.map((f) => `${f.label}: ${f.value}`),
      '',
      `${t.about.principlesTitle}:`,
      bullets(t.about.principles.map((p) => `${p.title}: ${p.text}`)),
    ),
  }

  const jobs = t.experience.jobs.map<KnowledgeDoc>((job) => ({
    title: `${section('experience')} · ${job.company}`,
    href: `#${job.id}`,
    text: lines(
      `${job.role}, ${job.company} (${job.place})`,
      job.period,
      job.note,
      bullets(job.points.map(plain)),
      `${zh ? '技术' : 'Tech'}: ${job.tags.join(', ')}`,
    ),
  }))

  const projects = t.projects.items.map<KnowledgeDoc>((p) => ({
    title: `${section('projects')} · ${p.title}`,
    href: `#${p.id}`,
    text: lines(
      `${p.title} (${p.kind})`,
      p.summary,
      bullets(p.points),
      `${zh ? '技术' : 'Tech'}: ${p.tags.join(', ')}`,
      p.links && p.links.map((l) => `${l.label}: ${l.href}`).join('\n'),
    ),
  }))

  const skills: KnowledgeDoc = {
    title: section('skills'),
    href: '#skills',
    text: t.skills.groups.map((g) => `${g.name}: ${g.items.join(', ')}`).join('\n'),
  }

  const contact: KnowledgeDoc = {
    title: section('contact'),
    href: '#contact',
    text: lines(
      t.contact.text,
      t.contact.location,
      `Email: ${links.email}`,
      `LinkedIn: ${links.linkedin}`,
      `GitHub: ${links.github}`,
      `${t.contact.resumeLabel}: https://alien0728.github.io${t.contact.resume}`,
      ...ASSISTANT_ONLY[lang],
    ),
  }

  // Only the answers: the questions say "you", which the model would copy. No "Topic:" labels
  // either, for the same reason.
  const faq: KnowledgeDoc = { title: t.faq.eyebrow, href: '#faq', text: bullets(t.faq.items.map((i) => i.a)) }

  const rewrite = zh ? thirdPersonZh : thirdPersonEn
  return [profile, ...jobs, ...projects, skills, faq, contact].map((d) => ({ ...d, text: rewrite(d.text) }))
}

const cache: Partial<Record<AskLang, KnowledgeDoc[]>> = {}

/** The documents for one site language, in a fixed order (the model cites them by number, starting at 1). */
export function knowledge(lang: AskLang): KnowledgeDoc[] {
  return (cache[lang] ??= build(lang))
}
