import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? 3014);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL,
    viewport: { width: 1280, height: 800 },
    colorScheme: "light",
  },
  webServer: {
    command: `NEXT_DISABLE_DEV_INDICATOR=1 npx next dev -p ${port}`,
    url: `${baseURL}/crear`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
