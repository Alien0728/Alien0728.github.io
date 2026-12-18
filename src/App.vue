<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from './components/AppIcon.vue'
import AskMe from './components/AskMe.vue'
import CandleChart from './components/CandleChart.vue'
import SiteHeader from './components/SiteHeader.vue'
import { links } from './content'
import { emphasis } from './emphasis'
import { useLocale } from './composables'

const { t } = useLocale()
const year = new Date().getFullYear()

const copied = ref(false)
let copiedTimer: number | undefined
async function copyEmail() {
  try {
    await navigator.clipboard.writeText(links.email)
  } catch {
    return
  }
  copied.value = true
  clearTimeout(copiedTimer)
  copiedTimer = window.setTimeout(() => (copied.value = false), 1800)
}
</script>

<template>
  <SiteHeader />

  <main id="main">
    <!-- Hero -->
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

    <!-- About -->
    <section id="about" class="section">
      <div class="container about">
        <div class="about__main">
          <p class="eyebrow" v-reveal>{{ t.about.eyebrow }}</p>
          <h2 class="section__title" v-reveal>{{ t.about.title }}</h2>
          <p v-for="(p, i) in t.about.body" :key="i" class="lead" v-reveal>{{ p }}</p>
          <dl class="facts" v-reveal>
            <div v-for="f in t.about.facts" :key="f.label" class="facts__row">
              <dt>{{ f.label }}</dt>
              <dd>{{ f.value }}</dd>
            </div>
          </dl>
        </div>
        <div class="about__side">
          <h3 class="side-title" v-reveal>{{ t.about.principlesTitle }}</h3>
          <ol class="principles">
            <li v-for="(p, i) in t.about.principles" :key="p.title" class="card principle" v-reveal="i * 80">
              <span class="principle__num">0{{ i + 1 }}</span>
              <div>
                <h4>{{ p.title }}</h4>
                <p>{{ p.text }}</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <!-- Experience -->
    <section id="experience" class="section section--alt">
      <div class="container">
        <p class="eyebrow" v-reveal>{{ t.experience.eyebrow }}</p>
        <h2 class="section__title" v-reveal>{{ t.experience.title }}</h2>
        <ol class="timeline">
          <li v-for="job in t.experience.jobs" :id="job.id" :key="job.id" class="timeline__item" v-reveal>
            <div class="timeline__when">{{ job.period }}</div>
            <article class="card job">
              <header class="job__head">
                <h3>{{ job.role }}</h3>
                <p class="job__company">
                  {{ job.company }} <span aria-hidden="true">·</span> {{ job.place }}
                </p>
              </header>
              <ul class="job__points">
                <li v-for="(pt, i) in job.points" :key="i">
                  <template v-for="(seg, j) in emphasis(pt)" :key="j">
                    <strong v-if="seg.strong">{{ seg.text }}</strong>
                    <template v-else>{{ seg.text }}</template>
                  </template>
                </li>
              </ul>
              <ul class="tags">
                <li v-for="tag in job.tags" :key="tag">{{ tag }}</li>
              </ul>
            </article>
          </li>
        </ol>
      </div>
    </section>

    <!-- Projects -->
    <section id="projects" class="section">
      <div class="container">
        <p class="eyebrow" v-reveal>{{ t.projects.eyebrow }}</p>
        <h2 class="section__title" v-reveal>{{ t.projects.title }}</h2>
        <p class="section__intro" v-reveal>{{ t.projects.intro }}</p>
        <div class="projects">
          <article
            v-for="(p, i) in t.projects.items"
            :id="p.id"
            :key="p.id"
            class="card project"
            :class="{ 'project--featured': p.featured }"
            v-reveal="(i % 2) * 80"
          >
            <div class="project__body">
              <p class="project__kind">{{ p.kind }}</p>
              <h3 class="project__title">{{ p.title }}</h3>
              <p class="project__summary">{{ p.summary }}</p>
              <ul class="project__points">
                <li v-for="pt in p.points" :key="pt">
                  <AppIcon name="check" :size="15" />
                  {{ pt }}
                </li>
              </ul>
              <ul class="tags">
                <li v-for="tag in p.tags" :key="tag">{{ tag }}</li>
              </ul>
              <div v-if="p.links" class="project__links">
                <a
                  v-for="l in p.links"
                  :key="l.href"
                  class="link-btn"
                  :href="l.href"
                  target="_blank"
                  rel="noopener"
                >
                  {{ l.label }}
                  <AppIcon name="external" :size="14" />
                </a>
              </div>
            </div>
            <CandleChart v-if="p.featured" class="project__visual" />
          </article>
        </div>
      </div>
    </section>

    <!-- Skills -->
    <section id="skills" class="section section--alt">
      <div class="container">
        <p class="eyebrow" v-reveal>{{ t.skills.eyebrow }}</p>
        <h2 class="section__title" v-reveal>{{ t.skills.title }}</h2>
        <div class="skills">
          <div v-for="(g, i) in t.skills.groups" :key="g.name" class="card skill" v-reveal="(i % 3) * 70">
            <h3>{{ g.name }}</h3>
            <ul class="tags tags--lg">
              <li v-for="item in g.items" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ + contact. #contact sits on the card itself: the FAQ above it is long, so a jump to the
         section would land on the FAQ (or, with late layout shifts, back in Skills). -->
    <section class="section">
      <div class="container">
        <div id="faq" class="faq" v-reveal>
          <p class="eyebrow">{{ t.faq.eyebrow }}</p>
          <h2 class="section__title">{{ t.faq.title }}</h2>
          <dl class="faq__list">
            <div v-for="item in t.faq.items" :key="item.q" class="card faq__item">
              <dt>{{ item.q }}</dt>
              <dd>{{ item.a }}</dd>
            </div>
          </dl>
        </div>
        <div id="contact" class="contact" v-reveal>
          <p class="eyebrow eyebrow--light">{{ t.contact.eyebrow }}</p>
          <h2 class="contact__title">{{ t.contact.title }}</h2>
          <p class="contact__text">{{ t.contact.text }}</p>
          <div class="contact__actions">
            <a class="btn btn--light" :href="`mailto:${links.email}`">
              <AppIcon name="mail" :size="16" />
              {{ t.contact.emailLabel }}
            </a>
            <a class="btn btn--outline-light" :href="t.contact.resume" download>
              <AppIcon name="download" :size="16" />
              {{ t.contact.resumeLabel }}
            </a>
            <button class="btn btn--outline-light" type="button" @click="copyEmail">
              <AppIcon :name="copied ? 'check' : 'copy'" :size="16" />
              <span>{{ copied ? t.ui.copied : links.email }}</span>
            </button>
          </div>
          <div class="contact__meta">
            <span><AppIcon name="pin" :size="15" /> {{ t.contact.location }}</span>
            <a :href="links.linkedin" target="_blank" rel="noopener"><AppIcon name="linkedin" :size="15" /> LinkedIn</a>
            <a :href="links.github" target="_blank" rel="noopener"><AppIcon name="github" :size="15" /> GitHub</a>
          </div>
          <span class="sr-only" aria-live="polite">{{ copied ? t.ui.copied : '' }}</span>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <p>© {{ year }} Goh Khian Meng · {{ t.footer.built }}</p>
      <a :href="links.source" target="_blank" rel="noopener">{{ t.footer.source }}</a>
    </div>
  </footer>

  <AskMe />
</template>
