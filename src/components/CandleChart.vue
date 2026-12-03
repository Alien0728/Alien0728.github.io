<script setup lang="ts">
// Decorative K-line illustration for the trading project card. Data is generated
// from a fixed seed so it looks the same on every load.
const W = 360
const H = 220
const COUNT = 28

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

const rand = rng(7)
let price = 100
const raw = Array.from({ length: COUNT }, () => {
  const open = price
  const close = open + (rand() - 0.42) * 6
  const high = Math.max(open, close) + rand() * 3
  const low = Math.min(open, close) - rand() * 3
  price = close
  return { open, close, high, low }
})

const min = Math.min(...raw.map((c) => c.low))
const max = Math.max(...raw.map((c) => c.high))
const pad = 16
const y = (v: number) => pad + ((max - v) / (max - min)) * (H - pad * 2 - 40)
const step = W / COUNT

const candles = raw.map((c, i) => ({
  x: i * step + step / 2,
  up: c.close >= c.open,
  top: y(Math.max(c.open, c.close)),
  bottom: y(Math.min(c.open, c.close)),
  high: y(c.high),
  low: y(c.low),
  vol: 8 + rand() * 26,
}))

// 5-period moving average of closes.
const ma = raw
  .map((_, i) => {
    const slice = raw.slice(Math.max(0, i - 4), i + 1)
    const avg = slice.reduce((s, c) => s + c.close, 0) / slice.length
    return `${i === 0 ? 'M' : 'L'}${(i * step + step / 2).toFixed(1)},${y(avg).toFixed(1)}`
  })
  .join(' ')

const last = raw[raw.length - 1]!
const lastY = y(last.close)
</script>

<template>
  <div class="chart" aria-hidden="true">
    <div class="chart__bar">
      <span class="chart__pair">BTC/USDT</span>
      <span class="chart__live"><i></i>LIVE</span>
    </div>
    <svg :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none">
      <g class="grid">
        <line v-for="n in 4" :key="n" x1="0" :x2="W" :y1="n * 40" :y2="n * 40" />
      </g>
      <g>
        <rect
          v-for="(c, i) in candles"
          :key="`v${i}`"
          class="vol"
          :class="c.up ? 'up' : 'down'"
          :x="c.x - step * 0.3"
          :y="H - c.vol"
          :width="step * 0.6"
          :height="c.vol"
        />
      </g>
      <g>
        <g v-for="(c, i) in candles" :key="i" class="candle" :class="c.up ? 'up' : 'down'" :style="{ '--i': i }">
          <line :x1="c.x" :x2="c.x" :y1="c.high" :y2="c.low" />
          <rect :x="c.x - step * 0.32" :y="c.top" :width="step * 0.64" :height="Math.max(1.5, c.bottom - c.top)" rx="1" />
        </g>
      </g>
      <path class="ma" :d="ma" pathLength="1" />
      <line class="last" x1="0" :x2="W" :y1="lastY" :y2="lastY" />
    </svg>
  </div>
</template>

<style scoped>
.chart {
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  background: var(--chart-bg);
  border: 1px solid var(--line);
  overflow: hidden;
  min-height: 240px;
}
.chart__bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
  border-bottom: 1px solid var(--line);
}
.chart__pair {
  color: var(--ink);
}
.chart__live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--up);
}
.chart__live i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  animation: pulse 1.6s ease-in-out infinite;
}
svg {
  flex: 1;
  width: 100%;
  height: auto;
  min-height: 200px;
}
.grid line {
  stroke: var(--line);
  stroke-dasharray: 2 4;
}
.vol {
  opacity: 0.18;
}
.vol.up,
.candle.up {
  fill: var(--up);
  stroke: var(--up);
}
.vol.down,
.candle.down {
  fill: var(--down);
  stroke: var(--down);
}
.candle line {
  stroke-width: 1.2;
}
.candle rect {
  stroke: none;
}
.candle {
  animation: rise 0.5s ease-out both;
  animation-delay: calc(var(--i) * 25ms);
  transform-origin: center;
  transform-box: fill-box;
}
.ma {
  fill: none;
  stroke: var(--accent);
  stroke-width: 1.6;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw 1.4s 0.4s ease-out forwards;
}
.last {
  stroke: var(--up);
  stroke-dasharray: 3 3;
  opacity: 0.7;
}
@keyframes rise {
  from {
    opacity: 0;
    transform: scaleY(0.2);
  }
}
@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes pulse {
  50% {
    opacity: 0.3;
  }
}
@media (prefers-reduced-motion: reduce) {
  .candle,
  .chart__live i {
    animation: none;
  }
  .ma {
    animation: none;
    stroke-dashoffset: 0;
  }
}
</style>
