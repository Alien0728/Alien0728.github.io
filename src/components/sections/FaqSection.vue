<script setup lang="ts">
import { useLocale } from '../../composables'

const { t } = useLocale()
</script>

<template>
  <section id="faq" class="section faq-section">
    <div class="container">
      <div class="faq" v-reveal>
        <p class="eyebrow">{{ t.faq.eyebrow }}</p>
        <h2 class="section__title">{{ t.faq.title }}</h2>
        <dl class="faq__list">
          <div v-for="item in t.faq.items" :key="item.q" class="card faq__item">
            <dt>{{ item.q }}</dt>
            <dd>{{ item.a }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The contact card follows straight on, so no bottom padding here: ContactSection sets the gap. */
.faq-section {
  padding-bottom: 0;
}
.faq__list {
  /* No default bottom margin: it would leak out past this section (no bottom padding) and widen the gap. */
  margin: 32px 0 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}
.faq__item {
  padding: 22px 24px;
}
.faq__item dt {
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 600;
}
.faq__item dd {
  margin: 8px 0 0;
  font-size: 15px;
  color: var(--muted);
}
@media (max-width: 720px) {
  .faq__list {
    grid-template-columns: 1fr;
  }
}
</style>
