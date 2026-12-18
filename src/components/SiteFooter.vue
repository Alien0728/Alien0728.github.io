<script setup lang="ts">
import { links } from '../content'
import { useLocale } from '../composables'

const { t } = useLocale()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <div class="container footer__inner">
      <p>© {{ year }} Goh Khian Meng · {{ t.footer.built }}</p>
      <a :href="links.source" target="_blank" rel="noopener">{{ t.footer.source }}</a>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  padding: 32px 0 40px;
  font-size: 14px;
  color: var(--muted);
}
.footer__inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
}
.footer a {
  color: var(--muted);
}
.footer a:hover {
  color: var(--accent);
}
</style>
