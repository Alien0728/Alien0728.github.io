<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useActiveSection, useLocale, useTheme } from '../composables'
import AppIcon from './AppIcon.vue'

const { t, toggleLocale } = useLocale()
const { theme, toggleTheme } = useTheme()
const active = useActiveSection(() => t.value.nav.map((n) => n.id))

const scrolled = ref(false)
const menuOpen = ref(false)

function onScroll() {
  scrolled.value = window.scrollY > 8
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') menuOpen.value = false
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
})

// Lock page scroll while the mobile menu is open.
watch(menuOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})
</script>

<template>
  <a class="skip" href="#main">{{ t.ui.skip }}</a>
  <header class="header" :class="{ 'is-scrolled': scrolled || menuOpen }">
    <div class="container header__inner">
      <a class="brand" href="#top" aria-label="Goh Khian Meng" @click="menuOpen = false">
        <span class="brand__mark">KM</span>
        <span class="brand__name">Goh Khian Meng</span>
      </a>

      <nav class="nav" :class="{ 'is-open': menuOpen }" aria-label="Primary">
        <a
          v-for="item in t.nav"
          :key="item.id"
          :href="`#${item.id}`"
          class="nav__link"
          :class="{ 'is-active': active === item.id }"
          :aria-current="active === item.id ? 'true' : undefined"
          @click="menuOpen = false"
          >{{ item.label }}</a
        >
      </nav>

      <div class="header__actions">
        <button class="icon-btn lang-btn" type="button" :aria-label="t.ui.langSwitchLabel" @click="toggleLocale">
          {{ t.ui.langSwitch }}
        </button>
        <button
          class="icon-btn"
          type="button"
          :aria-label="theme === 'dark' ? t.ui.themeToLight : t.ui.themeToDark"
          :title="theme === 'dark' ? t.ui.themeToLight : t.ui.themeToDark"
          @click="toggleTheme"
        >
          <AppIcon :name="theme === 'dark' ? 'sun' : 'moon'" />
        </button>
        <button
          class="icon-btn menu-btn"
          type="button"
          :aria-label="menuOpen ? t.ui.close : t.ui.menu"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
        >
          <AppIcon :name="menuOpen ? 'close' : 'menu'" />
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.skip {
  position: fixed;
  left: 16px;
  top: -60px;
  z-index: 100;
  padding: 10px 16px;
  border-radius: 10px;
  background: var(--accent);
  color: var(--on-accent);
  font-weight: 600;
  transition: top 0.2s;
}
.skip:focus {
  top: 12px;
}

.header {
  position: sticky;
  top: 0;
  z-index: 50;
  border-bottom: 1px solid transparent;
  transition:
    background-color 0.25s,
    border-color 0.25s,
    backdrop-filter 0.25s;
}
.header.is-scrolled {
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  backdrop-filter: saturate(160%) blur(14px);
  -webkit-backdrop-filter: saturate(160%) blur(14px);
  border-bottom-color: var(--line);
}
.header__inner {
  height: 64px;
  display: flex;
  align-items: center;
  gap: 24px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-display);
  font-weight: 600;
  color: var(--ink);
  text-decoration: none;
}
.brand__mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--accent);
  color: var(--on-accent);
  font-size: 13px;
  letter-spacing: 0.02em;
}

.nav {
  margin-left: auto;
  display: flex;
  gap: 4px;
}
.nav__link {
  position: relative;
  padding: 8px 12px;
  border-radius: 8px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  transition:
    color 0.2s,
    background-color 0.2s;
}
.nav__link:hover {
  color: var(--ink);
  background: var(--surface-2);
}
.nav__link.is-active {
  color: var(--accent);
}
.nav__link.is-active::after {
  content: '';
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 2px;
  height: 2px;
  border-radius: 2px;
  background: currentColor;
}

.header__actions {
  display: flex;
  gap: 6px;
}
.lang-btn {
  width: auto;
  padding: 0 12px;
  font-size: 13px;
  font-weight: 600;
}
.menu-btn {
  display: none;
}

@media (max-width: 820px) {
  .header__actions {
    margin-left: auto;
  }
  .menu-btn {
    display: inline-grid;
  }
  .nav {
    position: fixed;
    inset: 64px 0 auto;
    height: calc(100dvh - 64px);
    flex-direction: column;
    gap: 4px;
    padding: 16px;
    background: var(--bg);
    border-top: 1px solid var(--line);
    opacity: 0;
    visibility: hidden;
    transform: translateY(-8px);
    transition:
      opacity 0.2s,
      transform 0.2s,
      visibility 0.2s;
  }
  .nav.is-open {
    opacity: 1;
    visibility: visible;
    transform: none;
  }
  .nav__link {
    padding: 14px 12px;
    font-size: 18px;
    font-family: var(--font-display);
  }
  .nav__link.is-active::after {
    display: none;
  }
  .nav__link.is-active {
    background: var(--accent-soft);
  }
}
@media (max-width: 360px) {
  .brand__name {
    display: none;
  }
}
</style>
