<script setup lang="ts">
import { shallowRef } from 'vue'
import { links } from '../../content'
import { useLocale } from '../../composables'
import AppIcon from '../AppIcon.vue'

const { t } = useLocale()

const copied = shallowRef(false)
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
  <!-- #contact is on the card, not the section: links land on the card itself. -->
  <section class="section contact-section">
    <div class="container">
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
</template>

<style scoped>
/* Follows the FAQ straight on (FaqSection has no bottom padding). */
.contact-section {
  padding-top: clamp(48px, 8vw, 88px);
}
.contact {
  position: relative;
  overflow: hidden;
  padding: clamp(36px, 6vw, 72px);
  border-radius: 28px;
  background: linear-gradient(135deg, #0f6b63, #0a3f3b);
  color: #f2fbf9;
}
.contact::after {
  content: '';
  position: absolute;
  right: -120px;
  top: -120px;
  width: 360px;
  height: 360px;
  border-radius: 50%;
  border: 60px solid rgb(255 255 255 / 0.06);
  pointer-events: none;
}
.eyebrow--light {
  color: #9fe6d6;
}
.contact__title {
  font-size: clamp(30px, 5vw, 52px);
  max-width: 16ch;
  letter-spacing: -0.03em;
}
.contact__text {
  margin-top: 18px;
  max-width: 56ch;
  font-size: 17px;
  color: rgb(242 251 249 / 0.8);
}
.contact__actions {
  margin-top: 32px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.btn--light {
  background: #ffffff;
  color: #0a3f3b;
}
.btn--light:hover {
  background: #dff6f0;
}
.btn--outline-light {
  background: transparent;
  border-color: rgb(255 255 255 / 0.35);
  color: #ffffff;
  font-family: var(--font-mono);
  font-weight: 500;
  font-size: 14px;
}
.btn--outline-light:hover {
  border-color: #ffffff;
  background: rgb(255 255 255 / 0.08);
}
.contact__meta {
  margin-top: 36px;
  padding-top: 24px;
  border-top: 1px solid rgb(255 255 255 / 0.15);
  display: flex;
  flex-wrap: wrap;
  gap: 12px 28px;
  font-size: 14.5px;
  color: rgb(242 251 249 / 0.75);
}
.contact__meta > * {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.contact__meta a {
  color: inherit;
  text-decoration: none;
}
.contact__meta a:hover {
  color: #ffffff;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.contact :focus-visible {
  outline-color: #ffffff;
}

@media (max-width: 720px) {
  .contact {
    border-radius: 22px;
  }
  .contact__actions .btn {
    flex: 1 1 100%;
  }
}
</style>
