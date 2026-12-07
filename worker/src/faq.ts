import type { AskLang } from '../../src/ask/protocol'

// Answers recruiters ask for that the site doesn't spell out. Written in the third person, because
// the assistant quotes it. Keep every line true: the assistant treats it like the site itself.
export const FAQ: Record<AskLang, { title: string; items: string[] }> = {
  en: {
    title: 'FAQ',
    items: [
      'Availability: Khian Meng left EOS INNO Technology Enterprise in December 2026 and can start immediately, with no notice period.',
      'Singapore: Khian Meng is willing to relocate to Singapore. Working in Singapore would need an Employment Pass or S Pass sponsored by the employer.',
      'Employment type: Khian Meng is looking for permanent, full-time roles only, not contract roles.',
      'Time zone: Johor Bahru is on GMT+8, the same time zone as Singapore.',
    ],
  },
  zh: {
    title: '常见问题',
    items: [
      '到岗时间：健明已于 2026 年 12 月从 EOS INNO Technology Enterprise 离职，可以随时到岗，没有通知期。',
      '新加坡：健明愿意搬到新加坡工作。在新加坡工作需要雇主担保申请 Employment Pass 或 S Pass。',
      '雇佣形式：健明只考虑正式的全职职位，不考虑合同制职位。',
      '时区：新山和新加坡同属 GMT+8 时区。',
    ],
  },
}
