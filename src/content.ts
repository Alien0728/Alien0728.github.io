export type Locale = 'en' | 'zh'

export const links = {
  email: 'gkhianmeng@gmail.com',
  linkedin: 'https://www.linkedin.com/in/khian-meng-goh-567761233',
  github: 'https://github.com/Alien0728',
  source: 'https://github.com/Alien0728/Alien0728.github.io',
}

export interface Stat {
  value: string
  label: string
}

export interface Job {
  /** The card's anchor on the page; the same in every language. The assistant links its sources here. */
  id: string
  role: string
  company: string
  place: string
  period: string
  /** Optional one-line context under the company, e.g. how two jobs connect. */
  note?: string
  points: string[]
  tags: string[]
}

export interface Project {
  /** The card's anchor on the page; the same in every language. The assistant links its sources here. */
  id: string
  title: string
  kind: string
  summary: string
  points: string[]
  tags: string[]
  featured?: boolean
  links?: { label: string; href: string }[]
}

export interface SkillGroup {
  name: string
  items: string[]
}

export interface Content {
  meta: { title: string; description: string }
  nav: { id: string; label: string }[]
  ui: {
    skip: string
    menu: string
    close: string
    themeToLight: string
    themeToDark: string
    langSwitch: string
    langSwitchLabel: string
    copy: string
    copied: string
  }
  hero: {
    status: string
    hello: string
    name: string
    role: string
    tagline: string
    primary: string
    secondary: string
    photoAlt: string
    stats: Stat[]
  }
  about: {
    eyebrow: string
    title: string
    body: string[]
    principlesTitle: string
    principles: { title: string; text: string }[]
    facts: { label: string; value: string }[]
  }
  experience: { eyebrow: string; title: string; jobs: Job[] }
  projects: { eyebrow: string; title: string; intro: string; items: Project[] }
  skills: { eyebrow: string; title: string; groups: SkillGroup[] }
  /** Questions recruiters ask that the rest of the site doesn't answer. The assistant answers from these too. */
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[] }
  contact: {
    eyebrow: string
    title: string
    text: string
    emailLabel: string
    /** The résumé PDF in public/, without the phone number. */
    resume: string
    resumeLabel: string
    location: string
  }
  footer: { built: string; source: string }
}

const en: Content = {
  meta: {
    title: 'Goh Khian Meng — Frontend / Full Stack Developer',
    description:
      'Frontend / full stack developer with 6+ years in fintech. Vue 3 + TypeScript, PHP + Laravel, real-time trading interfaces and payment systems. Based in Johor Bahru, open to Singapore and Malaysia roles.',
  },
  nav: [
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'skills', label: 'Skills' },
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'Contact' },
  ],
  ui: {
    skip: 'Skip to content',
    menu: 'Open menu',
    close: 'Close menu',
    themeToLight: 'Switch to light theme',
    themeToDark: 'Switch to dark theme',
    langSwitch: '中文',
    langSwitchLabel: '切换到中文',
    copy: 'Copy email',
    copied: 'Copied!',
  },
  hero: {
    status: 'Available now · Singapore & Malaysia roles',
    hello: "Hi, I'm",
    name: 'Goh Khian Meng',
    role: 'Frontend / Full Stack Developer · Vue 3 + TypeScript',
    tagline:
      'I build fast, dependable web apps for fintech: real-time trading interfaces and payment systems that move real money.',
    primary: 'See my work',
    secondary: 'Get in touch',
    photoAlt: 'Portrait of Goh Khian Meng',
    stats: [
      { value: '6+', label: 'years building for the web' },
      { value: 'RM 1M+', label: 'monthly revenue on a gateway I built' },
      { value: '160+', label: 'views in a real-time trading PWA' },
      { value: '10', label: 'languages shipped with i18n' },
    ],
  },
  about: {
    eyebrow: 'About',
    title: 'Frontend and full stack, built for fintech.',
    body: [
      "I'm a frontend developer from Johor Bahru, Malaysia. Most of my six years have been in fintech, where a laggy price or a double-credited payment is a real problem, so I care a lot about reliability as well as polish.",
      "My main tools are Vue 3 and TypeScript, and I'm comfortable on the back end with PHP (Laravel, ThinkPHP), MySQL and Redis. I've also led small teams as a project manager, from gathering requirements to shipping to production.",
    ],
    principlesTitle: 'How I work',
    principles: [
      {
        title: 'Reliability by design',
        text: 'Reconnecting sockets, idempotent payment callbacks, contract tests against the old system. Things should keep working when the network or the user does something odd.',
      },
      {
        title: 'Product-minded',
        text: 'I talk to stakeholders, break the work into tasks and own delivery, not just the ticket in front of me.',
      },
      {
        title: 'AI-assisted, human-verified',
        text: 'I use Claude Code and Codex every day. I plan the architecture, review every change and prove the result with tests.',
      },
    ],
    facts: [
      { label: 'Based in', value: 'Johor Bahru, Malaysia (GMT+8)' },
      { label: 'Open to', value: 'Singapore (relocate or remote/hybrid) · Malaysia (on-site in JB, remote/hybrid elsewhere)' },
      { label: 'Languages', value: 'Mandarin (native), basic English & Malay' },
      { label: 'Education', value: 'Diploma in Computer Science, Southern University College' },
    ],
  },
  experience: {
    eyebrow: 'Experience',
    title: 'Where I have worked',
    jobs: [
      {
        id: 'exp-eos-inno',
        role: 'Frontend Developer (Full Stack)',
        company: 'EOS INNO Technology Enterprise',
        place: 'Johor, Malaysia',
        period: 'Mar 2025 – Dec 2026',
        note: 'Same business and team as Perfso Technology, continued here after the company restructured in Mar 2025.',
        points: [
          'Led the **AI-driven development** of a mobile-first, **real-time crypto trading PWA** in **Vue 3, TypeScript, Vite and Pinia**: **160+ views**, **10 languages**, light and dark themes. It passed internal product testing.',
          'Built the real-time data layer: **WebSocket auto-reconnect** with exponential backoff and resubscription, a **Web Worker clock** so heartbeats survive background tabs, and **100 ms batched market updates** to cut re-renders.',
          'Migrated a legacy system from **ThinkPHP 3.2 to 8.1 (PHP 8.4)** with **zero breaking changes** to external APIs, verified by **contract replay tests**; **20–30% faster**.',
          "Set up the team's **AI development workflow**: an agent rulebook, spec → decision → summary docs and reusable agent skills.",
        ],
        tags: ['Vue 3', 'TypeScript', 'WebSocket', 'PWA', 'ThinkPHP 8'],
      },
      {
        id: 'exp-perfso',
        role: 'Frontend Developer (Full Stack)',
        company: 'Perfso Technology',
        place: 'Johor, Malaysia',
        period: 'Nov 2020 – Feb 2025',
        note: 'The same business and team continued as EOS INNO Technology Enterprise from Mar 2025.',
        points: [
          'Built a **payment gateway** for the Vietnam market, writing nearly all of it myself: the payment pages in Vue, and the back end (MVC and admin UI) in Laravel. It went from kickoff to production in **under 2 months** and grew to **over RM 1M in monthly revenue**.',
          '**Project manager** for the gateway: worked out requirements with the client, helped merchants with API integration and technical issues, and led 2 developers who handled basic business requirements and acted as backup.',
          'Wrote the **payment callback handling** with **JWT + MD5 signature checks**, **row locking** and **idempotent processing**: a duplicate callback never credits an order twice, and **no payment data was lost** in production.',
          '**Project manager** for MLM systems, **leading a team of 3** (2 back end, 1 front end) while building the front end and the complex back-end logic myself. Gathered requirements with the client and helped customers solve problems.',
          'Main front-end developer of **FaceShort**, a short-drama streaming app (Uni-app iOS/Android app + Vue 3 web version), published on the App Store: **HLS (m3u8) streaming** with **next-episode preloading**, **Apple In-App Purchase and Google Play Billing**, **iOS offline packaging in Xcode**, and **OTA hot updates**.',
        ],
        tags: ['Vue', 'Laravel', 'Payments', 'Project management', 'Uni-app'],
      },
      {
        id: 'exp-weshare',
        role: 'Programmer',
        company: 'WeShare Internet Technology',
        place: 'Johor Bahru, Malaysia',
        period: 'Feb 2020 – Nov 2020',
        points: [
          'Taught myself **Flutter and Firebase** to build the company mobile app, and led planning and scope discussions with management.',
        ],
        tags: ['Flutter', 'Firebase'],
      },
    ],
  },
  projects: {
    eyebrow: 'Projects',
    title: 'Selected work',
    intro: 'Company products are private, so they are described rather than linked. The AI chat demos are open source, with live demos you can try.',
    items: [
      {
        id: 'project-trading-pwa',
        title: 'Real-time crypto trading PWA',
        kind: 'Company product · Lead frontend',
        summary:
          'A mobile-first trading app with spot, futures and time-based trading, demo accounts, K-line charts with indicators and drawing tools, earn products, KYC, deposits and withdrawals.',
        points: [
          '160+ views, 10 languages, light & dark themes',
          'Self-healing WebSocket layer with Web Worker heartbeats',
          'Batched market updates for smooth order books and charts',
        ],
        tags: ['Vue 3', 'TypeScript', 'Vite', 'Pinia', 'WebSocket'],
        featured: true,
      },
      {
        id: 'project-payment-gateway',
        title: 'Payment gateway',
        kind: 'Company product · Full stack & PM',
        summary:
          'Bank transfer with proof-of-payment upload and QR payments for the Vietnam market. I wrote nearly all of it: Vue payment pages, and a Laravel back end (MVC and admin UI).',
        points: [
          'Kickoff to production in < 2 months',
          'Over RM 1M in monthly revenue',
          'Idempotent, signed callbacks',
          'Requirements with the client, integration support for merchants',
        ],
        tags: ['Vue', 'Laravel', 'MySQL', 'Redis'],
      },
      {
        id: 'project-faceshort',
        title: 'FaceShort',
        kind: 'Mobile & web app · Main front-end developer',
        summary: 'A short-drama streaming app (Uni-app iOS/Android + Vue 3 web), published on the App Store.',
        points: [
          'HLS (m3u8) streaming: a native nvue list in the app, hls.js on the web with Safari native HLS as fallback',
          'Only the current video ±1 is mounted, so the next episode preloads while memory stays flat',
          'Apple In-App Purchase (StoreKit) and Google Play Billing for subscriptions and coins, with server-side receipt checks',
          'iOS offline packaging in Xcode, Android signing, and OTA hot updates that ship fixes without store review',
        ],
        tags: ['Uni-app', 'Vue 3', 'HLS', 'In-App Purchase', 'Xcode'],
      },
      {
        id: 'project-mlm',
        title: 'MLM membership & reward platforms',
        kind: 'Company product · PM & full stack',
        summary:
          'Member platforms with a referral (upline) tree, team and club rewards calculated by scheduled jobs, wallets with deposits and withdrawals, and an admin panel with roles and permissions.',
        points: [
          'Led a team of 3: 2 back end, 1 front end',
          'Built the front end and the complex back-end logic myself',
          'Top contributor on the main project, 1,000+ commits',
          'Requirements with the client, support for customers',
        ],
        tags: ['Vue 2', 'Element UI', 'Laravel', 'MySQL', 'i18n'],
      },
      {
        id: 'project-thinkphp-migration',
        title: 'ThinkPHP 3.2 → 8.1 migration',
        kind: 'Company project · AI-assisted',
        summary:
          'Moved a legacy trading back end to modern PHP without breaking a single external API or WebSocket message.',
        points: ['Contract replay tests against the old system', '20–30% faster, many legacy bugs fixed'],
        tags: ['PHP 8.4', 'ThinkPHP 8', 'Testing'],
      },
      {
        id: 'project-ai-chat-vue',
        title: 'AI chat demo · Vue',
        kind: 'Open source',
        summary:
          'A streaming AI chat front end: SSE over fetch, Markdown, code and KaTeX rendering, stop and retry, rate limits and a fault-injection mock server.',
        points: ['Runs fully in the browser'],
        tags: ['Vue 3', 'TypeScript', 'SSE'],
        links: [
          { label: 'Live demo', href: 'https://alien0728.github.io/ai-chat-demo/' },
          { label: 'Source', href: 'https://github.com/Alien0728/ai-chat-demo' },
        ],
      },
      {
        id: 'project-ai-chat-react',
        title: 'AI chat demo · React',
        kind: 'Open source',
        summary: 'The same streaming chat rebuilt in React 19 + TypeScript, to compare the two frameworks side by side.',
        points: ['Same features, same mock server'],
        tags: ['React 19', 'TypeScript', 'SSE'],
        links: [
          { label: 'Live demo', href: 'https://alien0728.github.io/ai-chat-demo-react/' },
          { label: 'Source', href: 'https://github.com/Alien0728/ai-chat-demo-react' },
        ],
      },
    ],
  },
  skills: {
    eyebrow: 'Skills',
    title: 'What I work with',
    groups: [
      {
        name: 'Front end',
        items: ['Vue 3', 'TypeScript', 'JavaScript', 'Vue 2', 'Pinia', 'Vuex', 'Vue Router', 'Vite', 'Webpack', 'UnoCSS', 'Sass', 'PWA'],
      },
      { name: 'Back end', items: ['PHP 8', 'Laravel', 'ThinkPHP 8', 'MySQL', 'Redis', 'Queues', 'REST APIs', 'WebSocket', 'AWS S3'] },
      {
        name: 'Expertise',
        items: ['Real-time data', 'Payment integration', 'i18n', 'Responsive design', 'Performance', 'Legacy migration'],
      },
      { name: 'Mobile', items: ['Uni-app', 'Flutter', 'Firebase'] },
      { name: 'Tools & AI', items: ['Claude Code', 'Codex', 'Git', 'Docker', 'CI', 'Agile'] },
    ],
  },
  faq: {
    eyebrow: 'FAQ',
    title: 'Things recruiters often ask',
    // Each answer must make sense without its question: the assistant only sees the answers.
    items: [
      {
        q: 'When can you start?',
        a: 'I left EOS INNO Technology Enterprise in December 2026 and can start immediately, with no notice period.',
      },
      { q: 'Why did you leave EOS INNO?', a: 'I left because EOS INNO Technology Enterprise closed down.' },
      {
        q: 'Can you work in Singapore?',
        a: "I'm willing to relocate to Singapore and happy to work in the office every day, hybrid or remote. I don't hold an Employment Pass yet, so working there would need an Employment Pass or S Pass sponsored by the employer.",
      },
      {
        q: 'What kind of role are you looking for?',
        a: "I'm looking for frontend or full stack developer roles, permanent and full-time only, not contract roles.",
      },
      {
        q: 'Where in Malaysia can you work, and do you take remote roles?',
        a: "I'm based in Johor Bahru. I can work on-site in Johor Bahru; for companies elsewhere in Malaysia I can work remote or hybrid, and I'm not relocating within Malaysia. I'm not looking for remote roles with companies outside Singapore and Malaysia.",
      },
      { q: 'How long have you used Vue?', a: "I've used Vue for more than five years." },
      {
        q: 'How do you test your code?',
        a: 'I have AI write the unit tests. Then I run through the whole flow myself to check that everything works.',
      },
      { q: 'What time zone are you in?', a: "I'm based in Johor Bahru, on GMT+8, the same time zone as Singapore." },
    ],
  },
  contact: {
    eyebrow: 'Contact',
    title: "Let's build something together.",
    text: "I'm looking for frontend or full stack developer roles. In Singapore I can relocate or work remote/hybrid; in Malaysia I can work on-site in Johor Bahru, or remote/hybrid elsewhere. I can start right away.",
    emailLabel: 'Email me',
    resume: '/Goh_Khian_Meng_Resume.pdf',
    resumeLabel: 'Download CV (PDF)',
    location: 'Johor Bahru, Malaysia · GMT+8',
  },
  footer: { built: 'Built with Vue 3, TypeScript and Vite.', source: 'View source' },
}

const zh: Content = {
  meta: {
    title: 'Goh Khian Meng — 前端 / 全栈开发工程师',
    description:
      '6 年多经验的前端 / 全栈开发工程师，专注金融科技。Vue 3 + TypeScript、PHP + Laravel，实时交易界面与支付系统。人在新山，求职新加坡、马来西亚岗位。',
  },
  nav: [
    { id: 'about', label: '关于' },
    { id: 'experience', label: '经历' },
    { id: 'projects', label: '项目' },
    { id: 'skills', label: '技能' },
    { id: 'faq', label: '常见问题' },
    { id: 'contact', label: '联系' },
  ],
  ui: {
    skip: '跳到正文',
    menu: '打开菜单',
    close: '关闭菜单',
    themeToLight: '切换到浅色主题',
    themeToDark: '切换到深色主题',
    langSwitch: 'EN',
    langSwitchLabel: 'Switch to English',
    copy: '复制邮箱',
    copied: '已复制！',
  },
  hero: {
    status: '随时到岗 · 求职新加坡、马来西亚岗位',
    hello: '你好，我是',
    name: 'Goh Khian Meng',
    role: '前端 / 全栈开发工程师 · Vue 3 + TypeScript',
    tagline: '我为金融科技打造快速、稳定的 Web 应用：实时交易界面，以及处理真金白银的支付系统。',
    primary: '看看我的作品',
    secondary: '联系我',
    photoAlt: 'Goh Khian Meng 的照片',
    stats: [
      { value: '6+', label: '年 Web 开发经验' },
      { value: 'RM 1M+', label: '我开发的支付网关每月收益' },
      { value: '160+', label: '个页面的实时交易 PWA' },
      { value: '10', label: '种语言（i18n）' },
    ],
  },
  about: {
    eyebrow: '关于我',
    title: '前端与全栈，专注金融科技。',
    body: [
      '我是来自马来西亚新山的前端开发工程师。6 年多的经验里，大部分时间在做金融科技产品。在这个领域，行情卡顿或重复入账都是真问题，所以我既在意界面打磨，也在意稳定可靠。',
      '我的主力是 Vue 3 和 TypeScript，后端也能用 PHP（Laravel、ThinkPHP）、MySQL 和 Redis。我也担任过项目经理，带小团队从收集需求一路做到上线。',
    ],
    principlesTitle: '我的做事方式',
    principles: [
      {
        title: '把稳定性设计进去',
        text: '断线自动重连、幂等的支付回调、和旧系统逐条比对的回放测试。网络出状况、用户操作不按常理时，系统也要能正常工作。',
      },
      {
        title: '有产品思维',
        text: '我会和需求方沟通、拆分任务并负责交付，而不只是完成眼前的工单。',
      },
      {
        title: '用 AI 开发，由人把关',
        text: '我每天用 Claude Code 和 Codex。由我规划架构、审核每一次改动，并用测试验证结果。',
      },
    ],
    facts: [
      { label: '所在地', value: '马来西亚新山（GMT+8）' },
      { label: '求职地区', value: '新加坡（可搬迁或远程/混合）· 马来西亚（新山可到岗，其他城市远程/混合）' },
      { label: '语言', value: '中文母语，英语和马来语能简单沟通' },
      { label: '学历', value: '南方大学学院 计算机科学文凭' },
    ],
  },
  experience: {
    eyebrow: '工作经历',
    title: '我待过的公司',
    jobs: [
      {
        id: 'exp-eos-inno',
        role: '前端开发工程师（全栈）',
        company: 'EOS INNO Technology Enterprise',
        place: '马来西亚柔佛',
        period: '2025 年 3 月 – 2026 年 12 月',
        note: '2025 年 3 月公司重组后，原 Perfso Technology 的同一业务和团队延续到这里。',
        points: [
          '主导用 **AI 开发**移动端优先的**实时加密货币交易 PWA**（**Vue 3、TypeScript、Vite、Pinia**）：**160+ 个页面**、**10 种语言**、深色 / 浅色主题，已通过产品内部测试。',
          '搭建实时数据层：**WebSocket 按指数退避自动重连**并恢复订阅；用 **Web Worker 计时**，让后台标签页的心跳不被限速；行情**每 100 毫秒批量处理**，减少重复渲染。',
          '把老系统从 **ThinkPHP 3.2 迁移到 8.1**（PHP 8.4），**对外 API 零改动**，用**回放测试**和旧系统逐条比对验证；**性能提升 20–30%**。',
          '建立团队的 **AI 开发流程**：AI agent 规则文件、“需求设计 → 决策 → 总结”文档，以及可复用的 agent skill。',
        ],
        tags: ['Vue 3', 'TypeScript', 'WebSocket', 'PWA', 'ThinkPHP 8'],
      },
      {
        id: 'exp-perfso',
        role: '前端开发工程师（全栈）',
        company: 'Perfso Technology',
        place: '马来西亚柔佛',
        period: '2020 年 11 月 – 2025 年 2 月',
        note: '2025 年 3 月起，同一业务和团队延续为 EOS INNO Technology Enterprise。',
        points: [
          '从零开发面向越南市场的**支付网关**，前后端基本都由我一人完成：支付页面用 Vue，后端（MVC 和管理后台界面）用 Laravel。**不到 2 个月**从立项到上线，后来平台**每月收益超过 100 万马币**。',
          '担任这个项目的**项目经理**：和客户讨论需求，协助商户完成接口对接、解决技术问题，并带领 2 名开发处理基础业务需求，主要作为后备人手。',
          '编写**支付回调处理**：**JWT + MD5 签名验证**、**行锁**和**幂等处理**，重复回调不会重复入账，上线后**支付数据零丢失**。',
          '担任 MLM 系统的**项目经理**，**带领 3 人团队**（2 名后端、1 名前端），同时亲自开发前端和复杂的后端逻辑；和客户讨论需求，并帮助用户解决问题。',
          '担任短剧 App **FaceShort** 的主力前端（Uni-app iOS/Android App + Vue 3 Web 版），已上架 App Store：**HLS（m3u8）播放**并**预加载下一集**，接入 **Apple 内购和 Google Play Billing**，负责 **Xcode iOS 离线打包**和**热更新**。',
        ],
        tags: ['Vue', 'Laravel', '支付', '项目管理', 'Uni-app'],
      },
      {
        id: 'exp-weshare',
        role: '程序员',
        company: 'WeShare Internet Technology',
        place: '马来西亚新山',
        period: '2020 年 2 月 – 2020 年 11 月',
        points: ['自学 **Flutter 和 Firebase** 开发公司 App，并负责和管理层讨论项目规划与范围。'],
        tags: ['Flutter', 'Firebase'],
      },
    ],
  },
  projects: {
    eyebrow: '项目',
    title: '代表作品',
    intro: '公司产品不公开，所以只做介绍、没有链接。AI 聊天 demo 是开源的，可以直接在线试用。',
    items: [
      {
        id: 'project-trading-pwa',
        title: '实时加密货币交易 PWA',
        kind: '公司产品 · 前端负责人',
        summary: '移动端优先的交易 App：现货、合约和时间周期交易、模拟盘、带指标和画线工具的 K 线图、理财产品、KYC、充值提现。',
        points: ['160+ 个页面、10 种语言、深色 / 浅色主题', '能自我恢复的 WebSocket 层，Web Worker 心跳', '行情批量更新，盘口和 K 线更流畅'],
        tags: ['Vue 3', 'TypeScript', 'Vite', 'Pinia', 'WebSocket'],
        featured: true,
      },
      {
        id: 'project-payment-gateway',
        title: '支付网关',
        kind: '公司产品 · 全栈 & 项目经理',
        summary: '面向越南市场的银行转账（上传付款凭证）和 QR 码支付。前后端基本都由我完成：Vue 支付页面，以及 Laravel 后端（MVC 和管理后台界面）。',
        points: ['不到 2 个月从立项到上线', '每月收益超过 100 万马币', '签名验证、幂等的支付回调', '和客户讨论需求，协助商户对接'],
        tags: ['Vue', 'Laravel', 'MySQL', 'Redis'],
      },
      {
        id: 'project-faceshort',
        title: 'FaceShort',
        kind: '移动 App 与 Web · 主力前端',
        summary: '短剧 App（Uni-app iOS/Android + Vue 3 Web 版），已上架 App Store。',
        points: [
          'HLS（m3u8）播放：App 用 nvue 原生列表，Web 用 hls.js，Safari 走原生 HLS',
          '只挂载当前视频前后各 1 个，下一集提前预加载，内存保持平稳',
          'Apple 内购（StoreKit）和 Google Play Billing，支持订阅和金币，服务端校验收据',
          'Xcode iOS 离线打包、Android 签名，以及无需重新过审的热更新',
        ],
        tags: ['Uni-app', 'Vue 3', 'HLS', '应用内购买', 'Xcode'],
      },
      {
        id: 'project-mlm',
        title: 'MLM 会员与奖励平台',
        kind: '公司产品 · 项目经理 & 全栈',
        summary: '会员平台：推荐关系（上下线）树、由定时任务计算的团队和俱乐部奖励、钱包充值提现，以及带角色权限的管理后台。',
        points: ['带领 3 人团队：2 名后端、1 名前端', '亲自开发前端和复杂的后端逻辑', '主项目贡献最多，1000+ 次提交', '和客户讨论需求，帮助用户解决问题'],
        tags: ['Vue 2', 'Element UI', 'Laravel', 'MySQL', 'i18n'],
      },
      {
        id: 'project-thinkphp-migration',
        title: 'ThinkPHP 3.2 → 8.1 迁移',
        kind: '公司项目 · AI 辅助',
        summary: '把老旧的交易后端升级到现代 PHP，对外 API 和 WebSocket 消息一条都没改。',
        points: ['和旧系统逐条比对的回放测试', '性能提升 20–30%，修复大量遗留 bug'],
        tags: ['PHP 8.4', 'ThinkPHP 8', '测试'],
      },
      {
        id: 'project-ai-chat-vue',
        title: 'AI 聊天 demo · Vue',
        kind: '开源',
        summary: '流式 AI 聊天前端：基于 fetch 的 SSE、Markdown / 代码 / KaTeX 渲染、停止和重试、限流，以及可注入故障的 mock 服务。',
        points: ['完全在浏览器里运行'],
        tags: ['Vue 3', 'TypeScript', 'SSE'],
        links: [
          { label: '在线 demo', href: 'https://alien0728.github.io/ai-chat-demo/' },
          { label: '源码', href: 'https://github.com/Alien0728/ai-chat-demo' },
        ],
      },
      {
        id: 'project-ai-chat-react',
        title: 'AI 聊天 demo · React',
        kind: '开源',
        summary: '用 React 19 + TypeScript 重写同一个流式聊天，方便对比两个框架。',
        points: ['相同功能、相同 mock 服务'],
        tags: ['React 19', 'TypeScript', 'SSE'],
        links: [
          { label: '在线 demo', href: 'https://alien0728.github.io/ai-chat-demo-react/' },
          { label: '源码', href: 'https://github.com/Alien0728/ai-chat-demo-react' },
        ],
      },
    ],
  },
  skills: {
    eyebrow: '技能',
    title: '我常用的技术',
    groups: [
      {
        name: '前端',
        items: ['Vue 3', 'TypeScript', 'JavaScript', 'Vue 2', 'Pinia', 'Vuex', 'Vue Router', 'Vite', 'Webpack', 'UnoCSS', 'Sass', 'PWA'],
      },
      { name: '后端', items: ['PHP 8', 'Laravel', 'ThinkPHP 8', 'MySQL', 'Redis', '队列', 'REST API', 'WebSocket', 'AWS S3'] },
      { name: '专长', items: ['实时数据', '支付对接', '多语言 i18n', '响应式设计', '性能优化', '老系统迁移'] },
      { name: '移动端', items: ['Uni-app', 'Flutter', 'Firebase'] },
      { name: '工具与 AI', items: ['Claude Code', 'Codex', 'Git', 'Docker', 'CI', '敏捷开发'] },
    ],
  },
  faq: {
    eyebrow: '常见问题',
    title: '招聘方常问的几件事',
    items: [
      { q: '什么时候可以到岗？', a: '我已于 2026 年 12 月从 EOS INNO Technology Enterprise 离职，可以随时到岗，没有通知期。' },
      { q: '为什么离开 EOS INNO？', a: '我离开是因为 EOS INNO Technology Enterprise 已经关闭。' },
      {
        q: '可以在新加坡工作吗？',
        a: '我愿意搬到新加坡工作，每天到公司上班、混合办公或远程都可以。我目前还没有 Employment Pass，在新加坡工作需要雇主担保申请 Employment Pass 或 S Pass。',
      },
      { q: '考虑什么类型的职位？', a: '我在找前端或全栈开发职位，只考虑正式的全职职位，不考虑合同制职位。' },
      {
        q: '马来西亚哪些地方可以工作？接受远程吗？',
        a: '我在新山，新山的职位可以到公司上班；马来西亚其他城市的公司，我接受远程或混合办公，不会在马来西亚境内搬迁。新加坡和马来西亚以外的公司的远程职位，我暂不考虑。',
      },
      { q: '用 Vue 多久了？', a: '我使用 Vue 已经超过 5 年。' },
      { q: '你怎么测试代码？', a: '我让 AI 编写单元测试，再亲自把完整流程跑一遍，确认一切正常。' },
      { q: '在哪个时区？', a: '我在新山，和新加坡同属 GMT+8 时区。' },
    ],
  },
  contact: {
    eyebrow: '联系',
    title: '一起做点好东西吧。',
    text: '我正在寻找前端或全栈开发岗位：新加坡可搬迁，也接受远程或混合办公；马来西亚新山可到岗，其他城市接受远程或混合办公。随时可以到岗。',
    emailLabel: '发邮件给我',
    resume: '/Goh_Khian_Meng_Resume_CN.pdf',
    resumeLabel: '下载简历（PDF）',
    location: '马来西亚新山 · GMT+8',
  },
  footer: { built: '使用 Vue 3、TypeScript 和 Vite 构建。', source: '查看源码' },
}

export const content: Record<Locale, Content> = { en, zh }
