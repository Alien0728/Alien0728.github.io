# Alien0728.github.io

My personal website: **https://alien0728.github.io**

A one-page introduction: who I am, where I've worked, selected projects, skills and how to reach me.

## Features

- English by default, with a 中文 switch that remembers your choice
- Light and dark themes (follows the system setting, with a toggle)
- Responsive layout with a mobile menu
- Active section highlighting in the nav, scroll-in animations (turned off for `prefers-reduced-motion`)
- Accessible: skip link, visible focus styles, labelled buttons

## Ask about me (AI assistant)

A chat button in the corner answers visitors' questions about me with Claude (Haiku 5.5). It answers only from this site's own text: [`worker/src/knowledge.ts`](worker/src/knowledge.ts) turns [`src/content.ts`](src/content.ts) into documents, so editing the site updates the answers too. Answers stream in and link to the sections they cite.

- **Front end:** [`src/components/AskMe.vue`](src/components/AskMe.vue) (the button) loads [`AskPanel.vue`](src/components/AskPanel.vue) on first use. The streaming client and state are in [`src/ask/`](src/ask/).
- **Back end:** a Cloudflare Worker in [`worker/`](worker/) (Hono). The model, system prompt and limits are fixed on the server. It only answers this site's origin, and rate limits each visitor (8 questions a minute) and everyone together (60 a minute).
- The assistant is hidden unless `VITE_ASK_API` is set at build time.

### Run it locally

```bash
cd worker && npm install
npm run dev:mock        # canned answers, no API key, nothing billed
# or: cp .dev.vars.example .dev.vars, add ANTHROPIC_API_KEY, then npm run dev
```

Then `npm run dev` in the repository root (`.env.development` points the site at `http://localhost:8787`). In mock mode, put `/error 429`, `/error 503`, `/refuse` or `/drop` in a question to see the error states.

### Deploy the Worker

```bash
cd worker
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY
npm run deploy           # prints https://ask-me.<your-subdomain>.workers.dev
```

Set the printed URL as the repository variable `ASK_API_URL` (Settings → Secrets and variables → Actions → Variables) and re-run the Pages deploy. Set a monthly spend limit in the Claude Console too. `npm test` and `npm run typecheck` in `worker/` check the Worker.

## Tech

Vue 3 (`<script setup>`) · TypeScript · Vite · plain CSS with custom properties. No UI library.

All text lives in [`src/content.ts`](src/content.ts), one object per language.

## Structure

Every area of the page is its own component, and [`src/App.vue`](src/App.vue) only puts them together:

```
src/
  App.vue                     SiteHeader · main(sections) · SiteFooter · AskMe — no markup or styles of its own
  style.css                   tokens, base styles and shared building blocks only
  components/
    SiteHeader.vue  SiteFooter.vue  AskMe.vue  AskPanel.vue  AppIcon.vue  CandleChart.vue
    sections/
      HeroSection.vue  AboutSection.vue  ExperienceSection.vue  ProjectsSection.vue
      SkillsSection.vue  FaqSection.vue  ContactSection.vue
      ExperienceItem.vue  ProjectCard.vue   (one job / one project, used by their section)
```

The rules, checked by [`src/structure.test.ts`](src/structure.test.ts) in CI (the full set, and the pitfalls already hit, are in [`AGENTS.md`](AGENTS.md)):

- `App.vue` holds only components (and `<main>`), no other markup and no `<style>`.
- A section component is one `<section>`, used once in `App.vue`, with exactly one `id` for links: on the section, or on the element inside it the link is about (`#contact` is on the contact card). Every nav link (`nav` in `content.ts`) has exactly one.
- A component's styles live in its own `<style scoped>`, media queries included. Only `AskMe` / `AskPanel` may use an unscoped style (for the v-html Markdown), and only for `ask-` classes.
- `style.css` styles only the shared classes listed in `SHARED_CLASSES` in the test (`.btn`, `.card`, `.section`, `.tags`…). A class used by one component belongs in that component.

To add a section: write `components/sections/<Name>Section.vue` with a `<section>` root, one `id` for links, and scoped styles, add its text to both languages in `content.ts`, add it to `App.vue`, and add a `nav` entry if it should be in the menu.

## Develop

```bash
npm install
npm run dev
npm run build
```

`main` only changes through pull requests. Push a branch and open a pull request into `main`: once [CI](.github/workflows/ci.yml) passes, [Auto-merge](.github/workflows/auto-merge.yml) squash-merges it, deletes the branch and deploys to GitHub Pages ([deploy.yml](.github/workflows/deploy.yml)). Open it as a draft to keep it from merging.
