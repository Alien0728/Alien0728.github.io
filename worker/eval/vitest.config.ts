import { defineConfig } from 'vitest/config'

// Only for `npm run eval`: the real-model checks in eval/*.eval.ts, which `npm test` leaves out.
export default defineConfig({
  test: {
    include: ['eval/**/*.eval.ts'],
    // About 8 seconds a question, to stay under the Worker's rate limit.
    testTimeout: 120_000,
  },
})
