import type { AskLang } from '../../src/ask/protocol'

// Answers recruiters ask for that the site doesn't spell out. Written in the third person, because
// the assistant copies its wording. Keep every line true: the assistant treats it like the site itself.
// No "Topic:" labels in front of the lines: the model copies them into answers.
export const FAQ: Record<AskLang, { title: string; items: string[] }> = {
  en: {
    title: 'FAQ',
    items: [
      'Khian Meng left EOS INNO Technology Enterprise in December 2026 and can start immediately, with no notice period.',
      'Khian Meng is willing to relocate to Singapore. Khian Meng does not hold an Employment Pass yet, so working in Singapore would need an Employment Pass or S Pass sponsored by the employer.',
      'Khian Meng is looking for permanent, full-time roles only, not contract roles.',
      'Johor Bahru, where Khian Meng is based, is on GMT+8, the same time zone as Singapore.',
    ],
  },
  zh: {
    title: '常见问题',
    items: [
      '健明已于 2026 年 12 月从 EOS INNO Technology Enterprise 离职，可以随时到岗，没有通知期。',
      '健明愿意搬到新加坡工作。健明目前还没有 Employment Pass，在新加坡工作需要雇主担保申请 Employment Pass 或 S Pass。',
      '健明只考虑正式的全职职位，不考虑合同制职位。',
      '健明所在的新山和新加坡同属 GMT+8 时区。',
    ],
  },
}
