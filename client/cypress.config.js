import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    // Local dev server by default; override with --config baseUrl=... to test the live site
    baseUrl: 'http://localhost:5173',
    video: true,
    screenshotOnRunFailure: true,
    // The free Render API sleeps, so the first request can take a while
    defaultCommandTimeout: 15000,
    requestTimeout: 60000,
    supportFile: false,
  },
})