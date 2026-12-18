<script setup lang="ts">
import { useLocale } from '../../composables'
import ProjectCard from './ProjectCard.vue'

const { t } = useLocale()
</script>

<template>
  <section id="projects" class="section">
    <div class="container">
      <p class="eyebrow" v-reveal>{{ t.projects.eyebrow }}</p>
      <h2 class="section__title" v-reveal>{{ t.projects.title }}</h2>
      <p class="section__intro" v-reveal>{{ t.projects.intro }}</p>
      <div class="projects">
        <ProjectCard v-for="(p, i) in t.projects.items" :key="p.id" :project="p" :delay="(i % 2) * 80" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.projects {
  margin-top: 48px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

@media (max-width: 720px) {
  .projects {
    grid-template-columns: 1fr;
  }
}
</style>
