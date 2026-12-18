# AGENTS.md

Rules for anyone (person or AI agent) changing this site, and a log of problems already hit so they aren't hit twice. The README covers what the site is and how to run it; its "Structure" section shows the file layout.

**Keep this file current.** When you hit a problem worth avoiding next time (a wrong assumption, a tool quirk, a bug that a rule or test would have caught), add it under [Pitfalls](#pitfalls) in the same pull request: what happened, why, and what to do instead. If it can be checked automatically, add a test as well and say so. Remove an entry once it no longer applies.

## Stack

Vue 3 (`<script setup lang="ts">`) · TypeScript · Vite · plain CSS with custom properties, no UI library. The "Ask about me" assistant's back end is a Cloudflare Worker in `worker/`, with its own tests.

## Rules

### Structure (enforced by `src/structure.test.ts`)

- `src/App.vue` only composes components: `SiteHeader`, `<main>` with the sections, `SiteFooter`, `AskMe`. No other markup and no `<style>`.
- Every area of the page is one component in `src/components/sections/<Name>Section.vue`. Its root is a single `<section>`, and `App.vue` uses it once.
- Each section component has exactly one static `id`, the one links point at: on the `<section>` by default, or on the element inside it that the link is about (`#contact` is on the contact card, so links land on the card, not on the section's top padding).
- Every nav entry (`nav` in `src/content.ts`) has exactly one section component with that id. Adding a section to the menu means adding it to `nav` in **both** languages.
- A repeated block (a job, a project card) is its own component next to its section, with typed props (`defineProps<{ job: Job }>()`).
- Styles live in the component's `<style scoped>`, media queries included. Only `AskMe` / `AskPanel` may use an unscoped style (for the v-html Markdown), and only for `ask-` classes.
- `src/style.css` holds tokens, base styles and the shared classes listed in `SHARED_CLASSES` in the test. A class used by one component belongs in that component. Add to the list only for a class that several components really share.

### Content

- All visible text is in `src/content.ts`, in both `en` and `zh`. Never hard-code text in a component.
- The assistant answers from the same text: `worker/src/knowledge.ts` turns `content.ts` into documents and uses the `nav` labels as their titles. After changing content or `nav`, run the worker's tests too.
- Key phrases in experience points are marked `**like this**` and shown in bold via `src/emphasis.ts`; no `v-html` for site text.

### Checks before a pull request

```bash
npx vue-tsc -b && npm test        # types + site tests, structure test included
cd worker && npx vitest run       # when content.ts or the assistant changed
npx vite build
```

For a visible change, look at it in the dev server (`npm run dev`) in English and Chinese, light and dark, at desktop width, at 821px (narrowest before the phone menu) and at 375px. For a refactor that should change nothing on screen, compare before and after, not by eye: record every element's box and key computed styles in the old version, then diff against the new one (see Pitfalls).

### Workflow

- `main` changes only through pull requests. Once CI passes, auto-merge squash-merges and deploys to GitHub Pages, so **opening a pull request is publishing**. Open it as a draft to hold it.
- One topic per branch; start from an up-to-date `main`.

## Pitfalls

Add new entries at the top. Format: **what went wrong** — why — what to do instead.

- **The hash jump on first load landed above its target** (`/#contact` showed Skills). — The page is built by JS and the web fonts swap in late, so the browser jumps before the layout settles and content above keeps growing. — `jumpToHashWhenSettled()` in `src/composables.ts` jumps again after `load` and `document.fonts.ready`, unless the visitor has already scrolled. Keep it when changing `main.ts`.
- **A nav link stopped short of what it names.** — `#contact` was on a section that opened with the long FAQ, so the contact card was far below the jump. — Put the id on the element the link is about; one section per area (now enforced).
- **Vitest reads CSS files as empty strings**, even with `?raw`, so a test about `style.css` passed without checking anything. — Vitest skips CSS by default. — `test.css.include` in `vite.config.ts` lets it read `style.css`. A test that reads a file must also assert the file isn't empty, and every new test must be seen failing once (break the rule on purpose) before you trust it.
- **`node:fs` and `import.meta.url` don't work in `src/` tests.** — The app's tsconfig has no Node types, and under happy-dom `import.meta.url` isn't a `file:` URL. — Read source files with `import.meta.glob(..., { query: '?raw', import: 'default', eager: true })`.
- **Removing a section's bottom padding opened a 16px gap.** — Default margins (here the `<dl>`'s `margin-bottom: 1em`) used to collapse into a larger margin; with no padding they leak out past the section. — When you change padding or split a section, reset the last child's default margins.
- **Scoped styles rename keyframes.** — `@keyframes` inside `<style scoped>` get a hash suffix, and only animations in the same block are rewritten. — Keyframes used by several components (`target-flash`) stay in `style.css`; keyframes used by one component go in its scoped style.
- **Scoped styles don't reach inside child components or v-html.** — Only a child component's root element gets the parent's scope attribute. — Style a child through a class on its root, `:deep()` for its insides, or an unscoped style with a component-only class prefix (what `AskPanel` does for Markdown).
- **A new nav item can wrap the header.** — The desktop nav shows down to 821px, and Chinese labels are wider. — Check that the nav stays on one line at 821px in both languages.
