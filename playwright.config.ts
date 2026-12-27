import { defineConfig, devices } from '@playwright/test';
import { PASSWORD } from './e2e/dane';

const PORT = 3210;
const channel = process.env.CI ? undefined : 'msedge';

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${PORT}`, locale: 'pl-PL', actionTimeout: 8_000, trace: 'retain-on-failure' },
  projects: [
    { name: 'strona', testMatch: 'strona.spec.ts', use: { ...devices['Desktop Edge'], channel } },
    { name: 'telefon', testMatch: 'strona.spec.ts', use: { ...devices['Pixel 7'], channel } },
    { name: 'panel', testMatch: 'panel.spec.ts', dependencies: ['strona', 'telefon'], use: { ...devices['Desktop Edge'], channel } },
  ],
  webServer: {
    command: `node e2e/serwer.mjs ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 120_000,
    env: {
      LOCAL_DATA_DIR: '.local-data/e2e',
      PANEL_PASSWORD: PASSWORD,
      PANEL_SECRET: 'sekret-uzywany-wylacznie-w-testach-e2e',
      PANEL_INSECURE_COOKIE: '1',
      SITE_URL: `http://localhost:${PORT}`,
    },
  },
});
