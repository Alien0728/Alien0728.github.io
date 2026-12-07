import type { AskLang } from '../../src/ask/protocol'

// Facts the assistant gives when asked but the site doesn't show (Khian Meng chose to keep the salary
// off the page). They go into the contact document. Written in the third person, like the FAQ.
export const ASSISTANT_ONLY: Record<AskLang, string[]> = {
  en: ["Khian Meng's expected salary for a role in Singapore is SGD 4,500 a month or more."],
  zh: ['健明在新加坡工作的期望月薪为 SGD 4,500 或以上。'],
}
