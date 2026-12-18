<script setup lang="ts">
import type { Project } from '../../content'
import AppIcon from '../AppIcon.vue'
import CandleChart from '../CandleChart.vue'

defineProps<{
  project: Project
  /** Reveal delay in ms, to stagger cards in the same row. */
  delay?: number
}>()
</script>

<template>
  <article
    :id="project.id"
    class="card project"
    :class="{ 'project--featured': project.featured }"
    v-reveal="delay"
  >
    <div class="project__body">
      <p class="project__kind">{{ project.kind }}</p>
      <h3 class="project__title">{{ project.title }}</h3>
      <p class="project__summary">{{ project.summary }}</p>
      <ul class="project__points">
        <li v-for="pt in project.points" :key="pt">
          <AppIcon name="check" :size="15" />
          {{ pt }}
        </li>
      </ul>
      <ul class="tags">
        <li v-for="tag in project.tags" :key="tag">{{ tag }}</li>
      </ul>
      <div v-if="project.links" class="project__links">
        <a
          v-for="l in project.links"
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
    <CandleChart v-if="project.featured" class="project__visual" />
  </article>
</template>

<style scoped>
.project {
  display: flex;
  padding: 28px;
  gap: 28px;
  transition:
    transform 0.25s,
    box-shadow 0.25s,
    border-color 0.25s;
}
.project:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-hover);
  border-color: color-mix(in srgb, var(--accent) 40%, var(--line));
}
.project--featured {
  grid-column: 1 / -1;
  align-items: stretch;
  background:
    linear-gradient(135deg, var(--accent-soft), transparent 55%),
    var(--surface);
}
.project__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.project__visual {
  flex: 0 0 46%;
}
.project__kind {
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--accent);
}
.project__title {
  margin-top: 8px;
  font-size: 22px;
}
.project--featured .project__title {
  font-size: clamp(24px, 3vw, 30px);
}
.project__summary {
  margin-top: 10px;
  font-size: 15px;
  color: var(--muted);
}
.project__points {
  margin: 16px 0 20px;
  display: grid;
  gap: 8px;
}
.project__points li {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-size: 14.5px;
  font-weight: 500;
}
.project__points svg {
  flex: none;
  margin-top: 4px;
  color: var(--up);
}
.project .tags {
  margin-top: auto;
}
.project__links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--line);
}
.link-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition:
    background-color 0.2s,
    color 0.2s;
}
.link-btn:hover {
  background: var(--accent);
  color: var(--on-accent);
}

/* The assistant's sources link to one project: flash it so it's clear which (target-flash is in style.css). */
.project:target {
  animation: target-flash 2s ease-out;
}

@media (max-width: 960px) {
  .project--featured {
    flex-direction: column;
  }
  /* In a column the 46% basis would apply to the card's (indefinite) height
     and the chart would spill out of the card; size it by its content. */
  .project--featured .project__visual {
    flex: none;
  }
}

@media (max-width: 720px) {
  .project {
    padding: 22px 20px;
  }
}
</style>
