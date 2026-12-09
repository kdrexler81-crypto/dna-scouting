import { defineConfig } from 'vitest/config';

const exclude = ['tests/**/*.spec.{js,mjs,cjs,ts}', 'node_modules/**', 'dist/**'];
if (!process.env.FIRESTORE_EMULATOR_HOST) {
  exclude.push('tests/rules.test.js');
}
if (!process.env.FIREBASE_STORAGE_EMULATOR_HOST) {
  exclude.push('tests/storage.rules.test.js');
}

const usingEmulators = Boolean(
  process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_STORAGE_EMULATOR_HOST
);

export default defineConfig({
  test: {
    include: ['tests/**/*.test.{js,mjs,cjs,ts}'],
    exclude,
    environment: 'node',
    fileParallelism: !usingEmulators,
  },
});
