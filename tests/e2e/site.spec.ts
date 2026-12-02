import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const routes = [
  { name: 'homepage', path: '/' },
  { name: 'writing', path: '/blog/' },
  { name: 'article', path: '/blog/an-introduction' },
];

for (const route of routes) {
  test(route.name + ' renders and fits viewport', async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    const response = await page.goto(route.path, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await mkdir('browser-evidence', { recursive: true });
    await page.screenshot({ path: 'browser-evidence/' + route.name + '-' + info.project.name + '.png', fullPage: true, animations: 'disabled' });
    expect(response?.ok()).toBeTruthy();
    await expect(page.locator('main h1')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'unexpected horizontal overflow').toBeLessThanOrEqual(1);
    expect(errors, 'unexpected browser errors').toEqual([]);
  });
}

test('navigate from homepage to writing and an article', async ({ page }) => {
  await page.goto('/');
  await page.locator('nav a[href="/blog"], nav a[href="/blog/"]').first().click();
  await expect(page).toHaveURL(/\/blog\/?$/);
  await page.locator('main a[href*="/blog/an-introduction"]').first().click();
  await expect(page.locator('main h1')).toContainText(/introduction/i);
});

test('production archive excludes drafts and favicon is served', async ({ page, request }) => {
  await page.goto('/blog/');
  await expect(page.locator('main')).not.toContainText(/notes on feeling good/i);
  const href = await page.locator('link[rel="icon"]').getAttribute('href');
  expect(href).toBeTruthy();
  const response = await request.get(href!);
  expect(response.ok()).toBeTruthy();
  expect(response.headers()['content-type']).toContain('svg');
});


test('dashboard omits deferred social and contribution panels', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'GitHub Activity' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Latest on X' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Beyond the Code' })).toBeVisible();
});
