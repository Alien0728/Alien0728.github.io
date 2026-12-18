<script setup lang="ts">
import { useLocale } from '../../composables'

const { t } = useLocale()
</script>

<template>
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
</template>

<style scoped>
.about {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 64px;
  align-items: start;
}
.lead {
  margin-top: 20px;
  font-size: 17px;
  color: var(--muted);
  max-width: 60ch;
}
.lead:first-of-type {
  margin-top: 24px;
}
.facts {
  margin: 32px 0 0;
  border-top: 1px solid var(--line);
}
.facts__row {
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid var(--line);
  font-size: 15px;
}
.facts dt {
  color: var(--muted);
}
.facts dd {
  margin: 0;
  font-weight: 500;
}
.side-title {
  font-size: 15px;
  font-family: var(--font-mono);
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted);
  margin: 6px 0 16px;
}
.principles {
  display: grid;
  gap: 14px;
}
.principle {
  display: flex;
  gap: 18px;
  padding: 22px 24px;
  transition:
    transform 0.25s,
    box-shadow 0.25s,
    border-color 0.25s;
}
.principle:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-hover);
  border-color: color-mix(in srgb, var(--accent) 40%, var(--line));
}
.principle__num {
  flex: none;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--accent);
  padding-top: 3px;
}
.principle h4 {
  font-size: 17px;
}
.principle p {
  margin-top: 6px;
  font-size: 15px;
  color: var(--muted);
}

@media (max-width: 960px) {
  .about {
    grid-template-columns: 1fr;
    gap: 48px;
  }
}

@media (max-width: 720px) {
  .facts__row {
    grid-template-columns: 1fr;
    gap: 2px;
  }
}
</style>
