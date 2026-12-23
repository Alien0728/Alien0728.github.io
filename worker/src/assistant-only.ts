import type { AskLang } from '../../src/ask/protocol'

// Facts the assistant gives when asked but the site doesn't show (Khian Meng chose to keep the salary
// off the page, and to give no figure here: this file is public too). They go into the contact document. Written in the third person, like the FAQ.
export const ASSISTANT_ONLY: Record<AskLang, string[]> = {
  en: ["Khian Meng's expected salary depends on the role, its scope and the type of work pass. Please get in touch to discuss it."],
  zh: ['健明的期望薪资视职位、工作范围和准证类型而定，欢迎直接联系他详谈。'],
}
