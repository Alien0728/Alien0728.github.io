import { computed, onBeforeUnmount, onMounted, ref, watch, type Directive } from 'vue'
import { content, type Locale } from './content'

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* storage may be blocked; the choice just won't persist */
  }
}

// Initial values come from the inline script in index.html.
const root = document.documentElement
const locale = ref<Locale>(root.lang.startsWith('zh') ? 'zh' : 'en')
const theme = ref<'light' | 'dark'>(root.dataset.theme === 'dark' ? 'dark' : 'light')

watch(
  locale,
  (l) => {
    root.lang = l === 'zh' ? 'zh-CN' : 'en'
    document.title = content[l].meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', content[l].meta.description)
  },
  { immediate: true },
)

watch(theme, (t) => {
  root.dataset.theme = t
})

export function useLocale() {
  const t = computed(() => content[locale.value])
  function toggleLocale() {
    locale.value = locale.value === 'en' ? 'zh' : 'en'
    save('lang', locale.value)
  }
  return { locale, t, toggleLocale }
}

export function useTheme() {
  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    save('theme', theme.value)
  }
  return { theme, toggleTheme }
}

/** Tracks which section is currently in the reading zone, for the nav highlight. */
export function useActiveSection(ids: () => string[]) {
  const active = ref('')
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) active.value = e.target.id
      },
      // A thin band a bit above the middle of the viewport.
      { rootMargin: '-40% 0px -55% 0px' },
    )
    for (const id of ids()) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
  })
  onBeforeUnmount(() => observer?.disconnect())
  return active
}

/** Fades elements in as they scroll into view. Skipped when reduced motion is preferred. */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
let revealObserver: IntersectionObserver | undefined

export const vReveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, binding) {
    if (reduceMotion || !('IntersectionObserver' in window)) return
    revealObserver ??= new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.classList.add('is-visible')
          revealObserver!.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    el.classList.add('reveal')
    if (binding.value) el.style.transitionDelay = `${binding.value}ms`
    revealObserver.observe(el)
  },
  beforeUnmount(el) {
    revealObserver?.unobserve(el)
  },
}

/**
 * Opening a link like /#contact: the page is built by JS and the web fonts swap in late, so the
 * browser's own jump happens before the layout settles and the content above keeps growing, which
 * leaves the visitor short of the target (in Skills, for #contact). Jump again once the page has
 * loaded and the fonts are in, unless the visitor has already started scrolling.
 */
export function jumpToHashWhenSettled() {
  const hash = location.hash
  if (hash.length < 2) return
  let touched = false
  const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
  const stop = () => (touched = true)
  for (const e of events) addEventListener(e, stop, { passive: true, once: true })
  const jump = () => {
    if (touched || location.hash !== hash) return
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'instant', block: 'start' })
  }
  jump()
  const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => addEventListener('load', r, { once: true }))
  Promise.all([loaded, document.fonts?.ready]).then(() => {
    // One more frame so layout from the swapped fonts is done.
    requestAnimationFrame(() => {
      jump()
      for (const e of events) removeEventListener(e, stop)
    })
  })
}
