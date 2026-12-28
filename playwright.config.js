/* The tests that need a page, in tests/browser. Run them with npm run test:browser, or npx playwright test --ui to watch. */
import { defineConfig } from '@playwright/test';

const github = !!process.env.CI;

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  forbidOnly: github,
  retries: github ? 1 : 0,
  reporter: github ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { browserName: 'chromium', viewport: { width: 1280, height: 800 }, trace: 'on-first-retry' }
});
