import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: /accounts\.spec\.js/,
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: 'list',
  timeout: 45000,
  use: {
    baseURL: 'http://127.0.0.1:4174',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4174 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4174',
    env: {
      VITE_USE_EMULATOR: 'true',
      VITE_EMULATOR_APP_ID: 'demo-dna-app',
    },
    reuseExistingServer: false,
    timeout: 120000,
  },
});
