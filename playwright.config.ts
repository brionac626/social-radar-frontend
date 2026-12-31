import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:3110",
    launchOptions: { executablePath: process.env.CHROMIUM },
  },
  webServer: ["hybrid", "mock", "live"].map((mode, i) => ({
    command: "node .next/standalone/server.js",
    url: "http://127.0.0.1:" + (3110 + i),
    env: { PORT: String(3110 + i), HOSTNAME: "127.0.0.1", DATA_MODE: mode },
    timeout: 90000,
  })),
});
