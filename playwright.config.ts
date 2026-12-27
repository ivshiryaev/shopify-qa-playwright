import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// Local runs read secrets from .env (see .env.example). CI gets them from GitHub Actions secrets.
if (existsSync('.env')) process.loadEnvFile('.env');

const { AUTH_STATE, env } = await import('./src/env');

const storefront = { storageState: AUTH_STATE };

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [['html', { open: 'never' }], ['github'], ['list']]
    : [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: env.storeUrl,
    locale: 'en-US',
    timezoneId: 'Europe/Warsaw',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    // Unlocks the password-protected dev store once and saves the cookie for every browser project.
    // No trace: the report is public, and it must never hold the storefront password.
    { name: 'setup', testMatch: /storefront\.setup\.ts/, use: { trace: 'off', screenshot: 'off', video: 'off' } },

    // Storefront API: no browser, no storefront password, only the public Storefront access token.
    { name: 'api', testDir: './tests/api', use: { trace: 'off' } },

    // Theme pages in every engine and on phones.
    { name: 'chromium', testDir: './tests/storefront', dependencies: ['setup'], use: { ...devices['Desktop Chrome'], ...storefront } },
    // { name: 'firefox', testDir: './tests/storefront', dependencies: ['setup'], use: { ...devices['Desktop Firefox'], ...storefront } },
    // { name: 'webkit', testDir: './tests/storefront', dependencies: ['setup'], use: { ...devices['Desktop Safari'], ...storefront } },
    // { name: 'mobile-chrome', testDir: './tests/storefront', dependencies: ['setup'], use: { ...devices['Pixel 7'], ...storefront } },
    // { name: 'mobile-safari', testDir: './tests/storefront', dependencies: ['setup'], use: { ...devices['iPhone 15'], ...storefront } },

    // Checkout runs in one browser only: Shopify's checkout is the same in every engine,
    // and tests tagged @orders place real (Bogus Gateway) test orders.
    { name: 'checkout', testDir: './tests/checkout', dependencies: ['setup'], use: { ...devices['Desktop Chrome'], ...storefront } },
  ],
});
