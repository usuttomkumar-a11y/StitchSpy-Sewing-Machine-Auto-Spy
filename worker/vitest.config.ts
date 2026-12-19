import { defineConfig } from 'vitest/config';

// Isolated Vitest config: prevents Vitest from loading the ROOT vite.config.ts
// (which pulls Tailwind/PWA plugins not installed in worker/).
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
