<script setup lang="ts">
import type { Job } from '../../content'
import { emphasis } from '../../emphasis'

defineProps<{ job: Job }>()
</script>

<template>
  <li :id="job.id" class="timeline__item" v-reveal>
    <div class="timeline__when">{{ job.period }}</div>
    <article class="card job">
      <header class="job__head">
        <h3>{{ job.role }}</h3>
        <p class="job__company">
          {{ job.company }} <span aria-hidden="true">·</span> {{ job.place }}
        </p>
        <p v-if="job.note" class="job__note">{{ job.note }}</p>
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
</template>

<style scoped>
.timeline__item {
  position: relative;
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
}
.timeline__item::before {
  content: '';
  position: absolute;
  left: 200px;
  top: 28px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  transform: translateX(-50%);
  background: var(--bg-alt);
  border: 2px solid var(--accent);
}
.timeline__item:first-child::before {
  background: var(--accent);
  box-shadow: 0 0 0 5px var(--accent-soft);
}
.timeline__when {
  padding: 20px 32px 0 0;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--muted);
  text-align: right;
}
.job {
  margin-left: 36px;
  padding: 26px 28px;
}
.job__head h3 {
  font-size: 20px;
}
.job__company {
  margin-top: 4px;
  font-size: 15px;
  color: var(--accent);
  font-weight: 500;
}
.job__note {
  margin-top: 6px;
  font-size: 14px;
  color: var(--muted);
}
.job__points {
  margin: 16px 0 18px;
  display: grid;
  gap: 10px;
}
.job__points li {
  position: relative;
  padding-left: 18px;
  font-size: 15px;
  color: var(--muted);
}
.job__points strong {
  color: var(--ink);
  font-weight: 600;
}
.job__points li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 0.72em;
  width: 6px;
  height: 6px;
  border-radius: 2px;
  background: var(--accent);
  opacity: 0.7;
}

/* The assistant's sources link to one job: flash it so it's clear which (target-flash is in style.css). */
.timeline__item:target > .card {
  animation: target-flash 2s ease-out;
}

@media (max-width: 720px) {
  .timeline__item {
    grid-template-columns: 1fr;
    padding-left: 28px;
  }
  .timeline__item::before {
    left: 5px;
    top: 6px;
  }
  .timeline__when {
    padding: 0 0 10px;
    text-align: left;
  }
  .job {
    margin-left: 0;
    padding: 22px 20px;
  }
}
</style>
