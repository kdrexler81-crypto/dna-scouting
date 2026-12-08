import { defineConfig } from 'vitest/config';

const exclude = ['tests/**/*.spec.{js,mjs,cjs,ts}', 'node_modules/**', 'dist/**'];
if (!process.env.FIRESTORE_EMULATOR_HOST) {
  exclude.push('tests/rules.test.js');
}

export default defineConfig({
  test: {
    include: ['tests/**/*.test.{js,mjs,cjs,ts}'],
    exclude,
    environment: 'node',
  },
});
