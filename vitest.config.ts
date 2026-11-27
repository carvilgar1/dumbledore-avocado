import { defineConfig } from 'vitest/config'

// Pure service tests: no DOM needed. The parity suite reads the shipped dataset from
// public/data/dist, so it runs against the same JSON the app downloads.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
