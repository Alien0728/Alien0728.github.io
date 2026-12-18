<script setup lang="ts">
import { links } from '../../content'
import { useLocale } from '../../composables'
import AppIcon from '../AppIcon.vue'

const { t } = useLocale()
</script>

<template>
  <section id="top" class="hero">
    <div class="hero__bg" aria-hidden="true"></div>
    <div class="container hero__grid">
      <div class="hero__text">
        <p class="status" v-reveal>
          <span class="status__dot" aria-hidden="true"></span>
          {{ t.hero.status }}
        </p>
        <h1 class="hero__title" v-reveal="60">
          <span class="hero__hello">{{ t.hero.hello }}</span>
          {{ t.hero.name }}
        </h1>
        <p class="hero__role" v-reveal="120">{{ t.hero.role }}</p>
        <p class="hero__tagline" v-reveal="180">{{ t.hero.tagline }}</p>
        <div class="hero__cta" v-reveal="240">
          <a class="btn btn--primary" href="#projects">
            {{ t.hero.primary }}
            <AppIcon name="arrow" :size="16" />
          </a>
          <a class="btn btn--ghost" href="#contact">{{ t.hero.secondary }}</a>
          <div class="hero__social">
            <a class="icon-btn" :href="links.github" target="_blank" rel="noopener" aria-label="GitHub">
              <AppIcon name="github" />
            </a>
            <a class="icon-btn" :href="links.linkedin" target="_blank" rel="noopener" aria-label="LinkedIn">
              <AppIcon name="linkedin" />
            </a>
            <a class="icon-btn" :href="t.contact.resume" download :aria-label="t.contact.resumeLabel" :title="t.contact.resumeLabel">
              <AppIcon name="download" />
            </a>
          </div>
        </div>
      </div>

      <div class="hero__photo" v-reveal="120">
        <img src="/avatar.jpg" :alt="t.hero.photoAlt" width="640" height="640" fetchpriority="high" />
        <span class="chip chip--float chip--a">Vue 3 + TypeScript</span>
        <span class="chip chip--float chip--b">Fintech · 6+ yrs</span>
      </div>
    </div>

    <div class="container">
      <ul class="stats">
        <li v-for="(s, i) in t.hero.stats" :key="s.value" class="stat" v-reveal="i * 70">
          <strong class="stat__value">{{ s.value }}</strong>
          <span class="stat__label">{{ s.label }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  padding: 72px 0 96px;
  overflow: hidden;
}
.hero__bg {
  position: absolute;
  inset: -64px 0 0;
  z-index: -1;
  background:
    radial-gradient(600px 400px at 85% 10%, var(--glow-a), transparent 70%),
    radial-gradient(500px 360px at 5% 60%, var(--glow-b), transparent 70%);
}
.hero__bg::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image: radial-gradient(var(--line) 1px, transparent 1px);
  background-size: 24px 24px;
  mask-image: linear-gradient(to bottom, black, transparent 85%);
  -webkit-mask-image: linear-gradient(to bottom, black, transparent 85%);
  opacity: 0.7;
}
.hero__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
  align-items: center;
  gap: 56px;
}
.status {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px 6px 10px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  font-size: 13.5px;
  font-weight: 500;
  color: var(--muted);
}
.status__dot {
  position: relative;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--up);
}
.status__dot::after {
  content: '';
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  background: var(--up);
  opacity: 0.35;
  animation: ping 2s ease-out infinite;
}
@keyframes ping {
  from {
    transform: scale(0.6);
    opacity: 0.5;
  }
  to {
    transform: scale(1.8);
    opacity: 0;
  }
}
.hero__title {
  margin-top: 24px;
  font-size: clamp(42px, 7vw, 76px);
  font-weight: 700;
  line-height: 1.02;
  letter-spacing: -0.035em;
}
.hero__hello {
  display: block;
  margin-bottom: 10px;
  font-size: 0.32em;
  font-weight: 500;
  letter-spacing: 0;
  color: var(--muted);
}
.hero__role {
  margin-top: 18px;
  font-family: var(--font-display);
  font-size: clamp(18px, 2.2vw, 22px);
  font-weight: 500;
  color: var(--accent);
}
.hero__tagline {
  margin-top: 16px;
  max-width: 52ch;
  font-size: 18px;
  color: var(--muted);
}
.hero__cta {
  margin-top: 32px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.hero__social {
  display: flex;
  gap: 8px;
  margin-left: 4px;
}
.hero__social .icon-btn {
  width: 46px;
  height: 46px;
}

.hero__photo {
  position: relative;
  justify-self: end;
  width: min(100%, 380px);
}
.hero__photo img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 28px;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-hover);
}
.hero__photo::before {
  content: '';
  position: absolute;
  inset: 18px -18px -18px 18px;
  z-index: -1;
  border-radius: 28px;
  border: 1.5px dashed var(--accent);
  opacity: 0.45;
}
.chip {
  display: inline-flex;
  align-items: center;
  padding: 8px 14px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface);
  box-shadow: var(--shadow);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}
.chip--float {
  position: absolute;
}
.chip--a {
  left: -28px;
  bottom: 48px;
  color: var(--accent);
}
.chip--b {
  right: -12px;
  top: 28px;
}

.stats {
  margin-top: 72px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow);
  overflow: hidden;
}
.stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 24px 26px;
}
.stat + .stat {
  border-left: 1px solid var(--line);
}
.stat__value {
  font-family: var(--font-display);
  font-size: clamp(26px, 3vw, 34px);
  font-weight: 700;
  letter-spacing: -0.02em;
}
.stat__label {
  font-size: 14px;
  line-height: 1.45;
  color: var(--muted);
}

@media (max-width: 960px) {
  .hero__grid {
    grid-template-columns: 1fr;
    gap: 48px;
  }
  .hero__photo {
    grid-row: 1;
    justify-self: start;
    width: min(100%, 260px);
  }
  .chip--a {
    left: auto;
    right: -80px;
    bottom: 32px;
  }
  .chip--b {
    right: -80px;
    top: 40px;
  }
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .stat:nth-child(3) {
    border-left: 0;
  }
  .stat:nth-child(n + 3) {
    border-top: 1px solid var(--line);
  }
}

@media (max-width: 720px) {
  .hero {
    padding: 40px 0 72px;
  }
  .hero__photo {
    width: 180px;
  }
  .hero__photo img {
    border-radius: 22px;
  }
  .hero__photo::before {
    inset: 10px -10px -10px 10px;
    border-radius: 22px;
  }
  .chip--a {
    right: auto;
    left: calc(100% + 24px);
    bottom: 24px;
  }
  .chip--b {
    right: auto;
    left: calc(100% + 24px);
    top: 36px;
  }
  .hero__tagline {
    font-size: 17px;
  }
  .hero__cta .btn {
    flex: 1 1 auto;
  }
  .hero__social {
    margin-left: 0;
  }
  .stats {
    margin-top: 56px;
  }
  .stat {
    padding: 18px;
  }
}

@media (max-width: 420px) {
  .chip--float {
    display: none;
  }
}
</style>
