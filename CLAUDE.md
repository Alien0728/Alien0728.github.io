# Alien0728.github.io

Personal site: Vue 3 + TypeScript + Vite, plain CSS. Read the README's "Structure" section before changing the page.

- Build every area of the page as a component (`src/components/sections/<Name>Section.vue`, root `<section id="…">`, `<style scoped>`). `App.vue` only composes components.
- Put a component's CSS, media queries included, in its own scoped style. `style.css` is for tokens, base styles and the shared classes listed in `SHARED_CLASSES` in `src/structure.test.ts`; add to that list only for a class that several components really share.
- All visible text goes in `src/content.ts`, in both `en` and `zh`.
- Check with `npx vue-tsc -b && npm test` (`src/structure.test.ts` enforces the structure), and `cd worker && npx vitest run` when content changes.
- `main` changes only through pull requests; CI passing auto-merges and deploys.
