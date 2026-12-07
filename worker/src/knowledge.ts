// Turns the website's own text (src/content.ts) into the documents the assistant answers from.
// The site and the assistant share one source, so editing the site updates the answers too.
import { content, links } from '../../src/content'
import type { AskLang } from '../../src/ask/protocol'

export interface KnowledgeDoc {
  /** Shown to visitors as the source of an answer, e.g. "Experience · Perfso Technology". */
  title: string
  /** The section of the site the source links to. */
  href: string
  text: string
}

const lines = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join('\n')
const bullets = (items: string[]) => items.map((i) => `- ${i}`).join('\n')

/**
 * The Chinese site speaks as "我". Answers quote the documents (citations), so rewrite them in the
 * third person here: "由我完成" becomes "由 Khian Meng 完成". "自我恢复" (self-healing) is not a pronoun.
 */
export function thirdPersonZh(text: string): string {
  return text
    .replace(/(?<!自)我/g, ' Khian Meng ')
    .replace(/ {2,}/g, ' ')
    .replace(/(^|\n|[，。：；、（「“‘]) /g, '$1')
    .replace(/ (?=[，。：；、）」”’]|\n|$)/g, '')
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
    href: '#experience',
    text: lines(
      `${job.role}, ${job.company} (${job.place})`,
      job.period,
      bullets(job.points),
      `${zh ? '技术' : 'Tech'}: ${job.tags.join(', ')}`,
    ),
  }))

  const projects = t.projects.items.map<KnowledgeDoc>((p) => ({
    title: `${section('projects')} · ${p.title}`,
    href: '#projects',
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
    ),
  }

  const docs = [profile, ...jobs, ...projects, skills, contact]
  return zh ? docs.map((d) => ({ ...d, text: thirdPersonZh(d.text) })) : docs
}

const cache: Partial<Record<AskLang, KnowledgeDoc[]>> = {}

/** The documents for one site language, in a fixed order (their index is what citations point to). */
export function knowledge(lang: AskLang): KnowledgeDoc[] {
  return (cache[lang] ??= build(lang))
}
