<script setup lang="ts">
import { useLocale } from '../../composables'

const { t } = useLocale()
</script>

<template>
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
</template>

<style scoped>
.skills {
  margin-top: 48px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}
.skill {
  padding: 24px;
}
.skill:first-child {
  grid-column: span 2;
}
.skill h3 {
  font-size: 17px;
  margin-bottom: 16px;
}

@media (max-width: 960px) {
  .skills {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .skills {
    grid-template-columns: 1fr;
  }
  .skill:first-child {
    grid-column: auto;
  }
}
</style>
