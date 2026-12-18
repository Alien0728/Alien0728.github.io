<script setup lang="ts">
import { useLocale } from '../../composables'
import ExperienceItem from './ExperienceItem.vue'

const { t } = useLocale()
</script>

<template>
  <section id="experience" class="section section--alt">
    <div class="container">
      <p class="eyebrow" v-reveal>{{ t.experience.eyebrow }}</p>
      <h2 class="section__title" v-reveal>{{ t.experience.title }}</h2>
      <ol class="timeline">
        <ExperienceItem v-for="job in t.experience.jobs" :key="job.id" :job="job" />
      </ol>
    </div>
  </section>
</template>

<style scoped>
.timeline {
  position: relative;
  margin-top: 48px;
  display: grid;
  gap: 24px;
}
.timeline::before {
  content: '';
  position: absolute;
  left: 200px;
  top: 8px;
  bottom: 8px;
  width: 1px;
  background: var(--line);
}

@media (max-width: 720px) {
  .timeline::before {
    left: 5px;
  }
}
</style>
