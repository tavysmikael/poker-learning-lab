import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://localhost:4173', viewport: { width: 1380, height: 960 }, trace: 'retain-on-failure' },
  webServer: {
    command: 'npx serve -s dist -l 4173',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
});
