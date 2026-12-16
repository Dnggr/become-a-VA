import { defineConfig } from 'vitest/config'

// Tests that need the Firebase emulator. Run with: npm run test:emu
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.emu.test.ts'],
    testTimeout: 15000,
    fileParallelism: false,
  },
})
