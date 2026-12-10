<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { renderMarkdown } from '../ask/markdown'
import { ASK_LIMITS } from '../ask/protocol'
import { askStrings } from '../ask/strings'
import { useAsk, type Turn } from '../ask/useAsk'
import { useLocale } from '../composables'
import { links } from '../content'
import AppIcon from './AppIcon.vue'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const { locale } = useLocale()
const s = computed(() => askStrings[locale.value])
const { turns, busy, atLimit, ask, retry, stop, reset } = useAsk()

const draft = ref('')
const input = ref<HTMLTextAreaElement>()
const log = ref<HTMLElement>()
const announcement = ref('')

const tooLong = computed(() => draft.value.trim().length > ASK_LIMITS.maxQuestionChars)
const canSend = computed(() => draft.value.trim() !== '' && !tooLong.value && !busy.value && !atLimit.value)
const last = computed<Turn | undefined>(() => turns.value[turns.value.length - 1])

function send(question = draft.value) {
  if (!question.trim() || busy.value || atLimit.value) return
  if (question.trim().length > ASK_LIMITS.maxQuestionChars) return
  ask(question)
  draft.value = ''
  void nextTick(() => {
    resize()
    scrollToEnd(true)
  })
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault()
    if (canSend.value) send()
  }
}

/** Grows the textarea with its text; the CSS max-height caps it. */
function resize() {
  const el = input.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight}px`
}

// Follow the answer as it streams, unless the visitor has scrolled up to read.
const FOLLOW_THRESHOLD_PX = 48
let following = true
function onScroll() {
  const el = log.value
  if (el) following = el.scrollHeight - el.scrollTop - el.clientHeight < FOLLOW_THRESHOLD_PX
}
function scrollToEnd(force = false) {
  const el = log.value
  if (el && (force || following)) el.scrollTop = el.scrollHeight
}
watch(
  () => [last.value?.answer.length, last.value?.status, last.value?.sources.length, atLimit.value],
  () => void nextTick(() => scrollToEnd()),
)
// When the list gets shorter (the phone keyboard opens, or the input grows), its scrollTop stays
// put, so the newest message slid out of view below. Keep it at the bottom if it was there.
const logResize = new ResizeObserver(() => scrollToEnd())
// Tapping the input opens the keyboard: show the latest message above it.
function onInputFocus() {
  following = true
  scrollToEnd()
}

// Tell screen readers when an answer settles, instead of reading every streamed word.
watch(
  () => last.value?.status,
  (status, before) => {
    if (before !== 'streaming' || !status || status === 'streaming') return
    const t = last.value!
    const notes = { failed: s.value.errors[t.error ?? 'server'], stopped: s.value.stopped, refused: s.value.refused, truncated: s.value.truncated }
    announcement.value = notes[status as keyof typeof notes] ?? s.value.answered
  },
)

function focusInput() {
  void nextTick(() => input.value?.focus({ preventScroll: true }))
}
watch(
  () => props.open,
  (open) => {
    if (!open) return
    focusInput()
    void nextTick(() => scrollToEnd(true))
  },
)

// Matches the full-screen breakpoint in the CSS below.
const narrowQuery = matchMedia('(max-width: 560px)')
const narrow = ref(narrowQuery.matches)
const onNarrowChange = (e: MediaQueryListEvent) => (narrow.value = e.matches)
narrowQuery.addEventListener('change', onNarrowChange)

// Full-screen on phones: keep the page behind it from scrolling.
watch(
  () => props.open && narrow.value,
  (lock) => (document.body.style.overflow = lock ? 'hidden' : ''),
  { immediate: true },
)

// A phone keyboard covers the bottom of the screen without shrinking 100dvh (iOS Safari, and
// Android Chrome unless the viewport meta tag asks for interactive-widget=resizes-content, as
// index.html does), which hid the input behind it. While the panel is full-screen, size it to the
// part of the screen that is still visible instead.
const visible = ref<{ top: number; height: number } | null>(null)
function onViewport() {
  const vv = window.visualViewport
  if (vv) visible.value = { top: vv.offsetTop, height: vv.height }
}
function followViewport(on: boolean) {
  const vv = window.visualViewport
  if (!vv) return
  const method = on ? 'addEventListener' : 'removeEventListener'
  vv[method]('resize', onViewport)
  vv[method]('scroll', onViewport)
  // The keyboard may have closed while the page was in the background, with no resize to follow.
  document[method]('visibilitychange', onViewport)
  if (on) onViewport()
  else visible.value = null
}
watch(() => props.open && narrow.value, followViewport, { immediate: true })
const panelStyle = computed(
  () => visible.value && { top: `${visible.value.top}px`, bottom: 'auto', height: `${visible.value.height}px` },
)

// On phones the panel covers the page and locks its scroll, so close it first, then jump.
function onSourceClick(e: MouseEvent, href: string) {
  if (!narrow.value) return
  e.preventDefault()
  emit('close')
  void nextTick(() => {
    // location.hash, not pushState: it also sets :target, which highlights the card.
    location.hash = href
    document.getElementById(href.slice(1))?.scrollIntoView()
  })
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) emit('close')
}
onMounted(() => {
  window.addEventListener('keydown', onKey)
  if (log.value) logResize.observe(log.value)
  if (props.open) focusInput()
  scrollToEnd(true)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  logResize.disconnect()
  narrowQuery.removeEventListener('change', onNarrowChange)
  followViewport(false)
  document.body.style.overflow = ''
})

function newConversation() {
  reset()
  announcement.value = ''
  focusInput()
}

// Rendering Markdown is the costly part of a re-render, and every streamed chunk re-renders the
// whole list. Only the streaming answer changes, so reuse the HTML of the others.
const rendered = new Map<number, { source: string; html: string }>()
function html(t: Turn): string {
  const hit = rendered.get(t.id)
  if (hit?.source === t.answer) return hit.html
  const out = renderMarkdown(t.answer)
  rendered.set(t.id, { source: t.answer, html: out })
  return out
}
watch(
  () => turns.value.length,
  () => {
    const live = new Set(turns.value.map((t) => t.id))
    for (const id of rendered.keys()) if (!live.has(id)) rendered.delete(id)
  },
)
</script>

<template>
  <section class="ask-panel" :style="panelStyle" role="dialog" aria-labelledby="ask-title" aria-describedby="ask-subtitle">
    <header class="ask-panel__head">
      <span class="ask-panel__mark" aria-hidden="true"><AppIcon name="chat" :size="18" /></span>
      <div class="ask-panel__titles">
        <h2 id="ask-title">{{ s.title }}</h2>
        <p id="ask-subtitle">{{ s.subtitle }}</p>
      </div>
      <button
        v-if="turns.length"
        class="ask-icon-btn"
        type="button"
        :aria-label="s.reset"
        :title="s.reset"
        @click="newConversation"
      >
        <AppIcon name="reset" :size="17" />
      </button>
      <button class="ask-icon-btn" type="button" :aria-label="s.close" :title="s.close" @click="emit('close')">
        <AppIcon name="close" :size="18" />
      </button>
    </header>

    <div ref="log" class="ask-panel__log" @scroll.passive="onScroll">
      <div v-if="!turns.length" class="ask-empty">
        <p>{{ s.intro }}</p>
        <ul class="ask-suggestions">
          <li v-for="q in s.suggestions" :key="q">
            <button type="button" @click="send(q)">{{ q }}</button>
          </li>
        </ul>
      </div>

      <ol v-else class="ask-turns">
        <li v-for="t in turns" :key="t.id" class="ask-turn">
          <p class="ask-msg ask-msg--user">
            <span class="sr-only">{{ s.you }}: </span>{{ t.question }}
          </p>

          <div class="ask-msg ask-msg--bot" :aria-busy="t.status === 'streaming'">
            <span class="sr-only">{{ s.assistant }}: </span>
            <p v-if="t.status === 'streaming' && !t.answer" class="ask-typing">
              <span class="ask-typing__dots" aria-hidden="true"><i></i><i></i><i></i></span>
              {{ s.thinking }}
            </p>
            <!-- eslint-disable-next-line vue/no-v-html -- sanitized in renderMarkdown -->
            <div v-if="t.answer" class="ask-md" v-html="html(t)"></div>

            <p v-if="t.status === 'refused'" class="ask-note">
              {{ s.refused }} <a :href="`mailto:${links.email}`">{{ links.email }}</a>
            </p>
            <p v-else-if="t.status === 'truncated'" class="ask-note">{{ s.truncated }}</p>
            <p v-else-if="t.status === 'stopped'" class="ask-note">{{ s.stopped }}</p>
            <div v-else-if="t.status === 'failed'" class="ask-note ask-note--error" role="alert">
              <p>
                {{ t.answer ? s.cutOff : s.errors[t.error ?? 'server'] }}
                <a v-if="t.error === 'unavailable'" :href="`mailto:${links.email}`">{{ links.email }}</a>
              </p>
              <button v-if="t === last && !t.answer" class="ask-retry" type="button" @click="retry">
                <AppIcon name="reset" :size="14" /> {{ s.retry }}
              </button>
            </div>

            <div v-if="t.sources.length" class="ask-sources">
              <span>{{ s.sources }}</span>
              <a v-for="src in t.sources" :key="src.doc" :href="src.href" @click="onSourceClick($event, src.href)">{{ src.title }}</a>
            </div>
          </div>
        </li>
      </ol>

      <p v-if="atLimit && !busy" class="ask-note ask-limit">
        {{ s.limit }} <a :href="`mailto:${links.email}`">{{ links.email }}</a>
      </p>
    </div>

    <form class="ask-composer" @submit.prevent="send()">
      <label class="sr-only" for="ask-input">{{ s.inputLabel }}</label>
      <textarea
        id="ask-input"
        ref="input"
        v-model="draft"
        rows="1"
        :placeholder="s.placeholder"
        :disabled="atLimit && !busy"
        :aria-invalid="tooLong"
        :aria-describedby="tooLong ? 'ask-too-long' : undefined"
        enterkeyhint="send"
        @input="resize"
        @keydown="onKeydown"
        @focus="onInputFocus"
      ></textarea>
      <button v-if="busy" class="ask-send" type="button" :aria-label="s.stop" :title="s.stop" @click="stop">
        <AppIcon name="stop" :size="16" />
      </button>
      <button v-else class="ask-send" type="submit" :aria-label="s.send" :title="s.send" :disabled="!canSend">
        <AppIcon name="send" :size="18" />
      </button>
      <p v-if="tooLong" id="ask-too-long" class="ask-composer__hint">{{ s.tooLong(ASK_LIMITS.maxQuestionChars) }}</p>
    </form>

    <p class="sr-only" aria-live="polite">{{ announcement }}</p>
  </section>
</template>

<style>
.ask-panel {
  position: fixed;
  right: 24px;
  bottom: 88px;
  z-index: 60;
  display: flex;
  flex-direction: column;
  width: 384px;
  height: min(620px, calc(100dvh - 120px));
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow-hover);
  /* clip, not hidden: a hidden box can still be scrolled by focus or scrollIntoView. */
  overflow: clip;
  animation: ask-in 0.22s cubic-bezier(0.2, 0.7, 0.2, 1);
}
@keyframes ask-in {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }
}

.ask-panel__head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 12px 14px 16px;
  border-bottom: 1px solid var(--line);
}
.ask-panel__mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--accent);
}
.ask-panel__titles {
  flex: 1;
  min-width: 0;
}
.ask-panel__titles h2 {
  font-size: 15.5px;
}
.ask-panel__titles p {
  font-size: 12.5px;
  color: var(--muted);
  line-height: 1.4;
}
.ask-icon-btn {
  display: grid;
  place-items: center;
  flex: none;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  transition:
    background-color 0.2s,
    color 0.2s;
}
.ask-icon-btn:hover {
  background: var(--surface-2);
  color: var(--ink);
}

.ask-panel__log {
  /* Contains the absolutely positioned .sr-only labels inside the scrolling list. */
  position: relative;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 16px;
  font-size: 14.5px;
  line-height: 1.6;
}

.ask-empty p {
  color: var(--muted);
}
.ask-suggestions {
  display: grid;
  gap: 8px;
  margin-top: 16px;
}
.ask-suggestions button {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: transparent;
  text-align: left;
  font-size: 14px;
  line-height: 1.45;
  cursor: pointer;
  transition:
    border-color 0.2s,
    color 0.2s;
}
.ask-suggestions button:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.ask-turns {
  display: grid;
  gap: 18px;
}
.ask-turn {
  display: grid;
  gap: 10px;
}
.ask-msg--user {
  justify-self: end;
  max-width: 85%;
  padding: 8px 12px;
  border-radius: 14px 14px 4px 14px;
  background: var(--accent);
  color: var(--on-accent);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.ask-msg--bot {
  max-width: 100%;
  overflow-wrap: anywhere;
}

.ask-md > * + * {
  margin-top: 8px;
}
.ask-md ul,
.ask-md ol {
  padding-left: 20px;
}
.ask-md ul {
  list-style: disc;
}
.ask-md ol {
  list-style: decimal;
}
.ask-md li + li {
  margin-top: 4px;
}
.ask-md code {
  padding: 1px 5px;
  border-radius: 6px;
  background: var(--surface-2);
  font-family: var(--font-mono);
  font-size: 0.88em;
}

.ask-typing {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--muted);
}
.ask-typing__dots {
  display: inline-flex;
  gap: 3px;
}
.ask-typing__dots i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  animation: ask-dot 1s infinite ease-in-out;
}
.ask-typing__dots i:nth-child(2) {
  animation-delay: 0.15s;
}
.ask-typing__dots i:nth-child(3) {
  animation-delay: 0.3s;
}
@keyframes ask-dot {
  0%,
  80%,
  100% {
    opacity: 0.25;
    transform: translateY(0);
  }
  40% {
    opacity: 1;
    transform: translateY(-3px);
  }
}

.ask-note {
  margin-top: 8px;
  font-size: 13px;
  color: var(--muted);
}
.ask-note--error {
  display: grid;
  justify-items: start;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--down) 10%, transparent);
  color: var(--ink);
}
.ask-limit {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px dashed var(--line);
}
.ask-retry {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.ask-retry:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.ask-sources {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  font-size: 12.5px;
  color: var(--muted);
}
.ask-sources a {
  padding: 2px 9px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  text-decoration: none;
  transition:
    border-color 0.2s,
    color 0.2s;
}
.ask-sources a:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.ask-composer {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 8px;
  padding: 12px;
  border-top: 1px solid var(--line);
}
.ask-composer textarea {
  flex: 1;
  min-width: 0;
  min-height: 42px;
  max-height: 132px;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg);
  color: var(--ink);
  font: inherit;
  font-size: 14.5px;
  line-height: 1.45;
  resize: none;
  transition: border-color 0.2s;
}
.ask-composer textarea:focus-visible {
  outline: none;
  border-color: var(--accent);
}
.ask-composer textarea[aria-invalid='true'] {
  border-color: var(--down);
}
.ask-composer textarea:disabled {
  opacity: 0.6;
}
.ask-composer__hint {
  flex-basis: 100%;
  font-size: 12.5px;
  color: var(--down);
}
.ask-send {
  display: grid;
  place-items: center;
  flex: none;
  width: 42px;
  height: 42px;
  border: 0;
  border-radius: 12px;
  background: var(--accent);
  color: var(--on-accent);
  cursor: pointer;
  transition:
    background-color 0.2s,
    opacity 0.2s;
}
.ask-send:hover:not(:disabled) {
  background: var(--accent-strong);
}
.ask-send:disabled {
  opacity: 0.4;
  cursor: default;
}

@media (max-width: 560px) {
  .ask-panel {
    inset: 0;
    width: auto;
    height: 100dvh;
    border: 0;
    border-radius: 0;
  }
  /* 16px stops iOS Safari from zooming in on focus. */
  .ask-composer textarea {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ask-panel,
  .ask-typing__dots i {
    animation: none;
  }
}
</style>
