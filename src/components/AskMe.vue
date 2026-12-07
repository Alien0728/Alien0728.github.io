<script setup lang="ts">
// The "Ask about me" launcher. The chat panel (and its Markdown renderer) loads on first use,
// so visitors who never open it don't download it.
import { computed, defineAsyncComponent, ref } from 'vue'
import { askStrings } from '../ask/strings'
import { ASK_API, useAsk } from '../ask/useAsk'
import { useLocale } from '../composables'
import AppIcon from './AppIcon.vue'

const loadPanel = () => import('./AskPanel.vue')
const AskPanel = defineAsyncComponent(loadPanel)

const { locale } = useLocale()
const s = computed(() => askStrings[locale.value])
const { open } = useAsk()
const launcher = ref<HTMLButtonElement>()
const everOpened = ref(open.value)

function toggle() {
  everOpened.value = true
  open.value = !open.value
}

function close() {
  open.value = false
  launcher.value?.focus()
}
</script>

<template>
  <template v-if="ASK_API">
    <button
      ref="launcher"
      class="ask-launcher"
      :class="{ 'is-open': open }"
      type="button"
      :aria-label="open ? s.close : s.launcherLabel"
      :aria-expanded="open"
      aria-controls="ask-panel"
      @click="toggle"
      @pointerenter="loadPanel"
      @focus="loadPanel"
    >
      <AppIcon :name="open ? 'close' : 'chat'" :size="20" />
      <span class="ask-launcher__label">{{ s.launcher }}</span>
    </button>
    <AskPanel v-if="everOpened" v-show="open" id="ask-panel" :open="open" @close="close" />
  </template>
</template>

<style>
.ask-launcher {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 60;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 52px;
  padding: 0 20px 0 16px;
  border: 0;
  border-radius: 999px;
  background: var(--accent);
  color: var(--on-accent);
  font-weight: 600;
  font-size: 15px;
  box-shadow:
    0 10px 28px -10px var(--accent),
    var(--shadow);
  cursor: pointer;
  transition:
    background-color 0.2s,
    transform 0.2s;
}
.ask-launcher:hover {
  background: var(--accent-strong);
}
.ask-launcher:active {
  transform: scale(0.97);
}
.ask-launcher:focus-visible {
  outline-offset: 4px;
  border-radius: 999px;
}
.ask-launcher.is-open {
  padding: 0;
  width: 52px;
  justify-content: center;
}
.ask-launcher.is-open .ask-launcher__label {
  display: none;
}

@media (max-width: 560px) {
  .ask-launcher {
    right: 16px;
    bottom: 16px;
    width: 52px;
    padding: 0;
    justify-content: center;
  }
  .ask-launcher__label {
    display: none;
  }
  /* The panel is full screen here and has its own close button. */
  .ask-launcher.is-open {
    display: none;
  }
}
</style>
