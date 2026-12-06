import { defineConfig } from '@playwright/test'

const externalPreview = process.env.DW_TEST_BASE_URL
const engine = process.env.DW_BROWSER_ENGINE
const browserName = engine === 'firefox' || engine === 'webkit' ? engine : 'chromium'

export default defineConfig({
  use: {
    baseURL: externalPreview ?? 'http://127.0.0.1:4173',
    browserName,
    channel: browserName === 'chromium' ? process.env.DW_BROWSER_CHANNEL : undefined,
    launchOptions: browserName === 'chromium' ? {args: ['--enable-unsafe-swiftshader']} : undefined,
  },
  webServer: externalPreview ? undefined : {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
})
