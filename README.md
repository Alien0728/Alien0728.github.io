# Alien0728.github.io

My personal website: **https://alien0728.github.io**

A one-page introduction: who I am, where I've worked, selected projects, skills and how to reach me.

## Features

- English / 中文 switch (follows the browser language on first visit, then remembers your choice)
- Light and dark themes (follows the system setting, with a toggle)
- Responsive layout with a mobile menu
- Active section highlighting in the nav, scroll-in animations (turned off for `prefers-reduced-motion`)
- Accessible: skip link, visible focus styles, labelled buttons

## Tech

Vue 3 (`<script setup>`) · TypeScript · Vite · plain CSS with custom properties. No UI library.

All text lives in [`src/content.ts`](src/content.ts), one object per language.

## Develop

```bash
npm install
npm run dev
npm run build
```

Pushing to `main` builds and deploys to GitHub Pages with [GitHub Actions](.github/workflows/deploy.yml).
