import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const routes = [
  { name: 'homepage', path: '/' },
  { name: 'writing', path: '/blog/' },
  { name: 'article', path: '/blog/show-me-your-work-clanker' },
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
    if (route.name === 'article') {
      await expect(page.getByRole('heading', { level: 1, name: 'Show me your work, Clanker!' })).toBeVisible();
      const body = page.locator('.post-content');
      await expect(body.locator('strong').filter({ hasText: /^gave no proof$/ })).toBeVisible();
      await expect(body.locator('em').filter({ hasText: /^heebie-jeebies$/ })).toBeVisible();
      const combinedEmphasis = body.locator('strong em, em strong').filter({ hasText: /^show its work$/ });
      await expect(combinedEmphasis).toBeVisible();
      await expect(body.locator('ul > li')).toHaveCount(5);
      await expect(body.locator('ol > li')).toHaveCount(4);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'unexpected horizontal overflow').toBeLessThanOrEqual(1);
    expect(errors, 'unexpected browser errors').toEqual([]);
  });
}

test('navigate from homepage to writing and an article', async ({ page }) => {
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Open navigation menu' });
  if (await menu.isVisible()) await menu.click();
  await page.locator('nav a[href="/blog"], nav a[href="/blog/"]').first().click();
  await expect(page).toHaveURL(/\/blog\/?$/);
  await page.locator('main a[href*="/blog/an-introduction"]').first().click();
  await expect(page.locator('main h1')).toContainText(/introduction/i);
});

test('production archive excludes drafts and favicon is served', async ({ page, request }) => {
  await page.goto('/blog/');
  await expect(page.locator('main')).not.toContainText(/notes on feeling good/i);
  await expect(page.getByRole('link', { name: 'Show me your work, Clanker!', exact: true })).toBeVisible();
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

test('navigation adapts to viewport and supports keyboard dismissal', async ({ page }, info) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open navigation menu' });
  const links = page.locator('#site-nav-links');
  if (info.project.name === 'mobile') {
    await expect(toggle).toBeVisible();
    await expect(links).toBeHidden();
    await toggle.click();
    await expect(links).toBeVisible();
    await expect(toggle.or(page.getByRole('button', { name: 'Close navigation menu' }))).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(links).toBeHidden();
    await expect(toggle).toBeFocused();
  } else {
    await expect(toggle).toBeHidden();
    await expect(links).toBeVisible();
  }
});

test('footer stays in document flow and icons render without repeated writing decorations', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('.site-footer');
  await expect(footer).toHaveCSS('position', 'static');
  await expect(footer).toContainText('Jeremy Wenzel');
  await expect(footer.locator('a')).toHaveCount(0);
  await expect(page.locator('.writing-list .article-symbol')).toHaveCount(0);
  const icons = page.locator('[data-interest-icon]');
  await expect(icons).toHaveCount(5);
  for (const icon of await icons.all()) await expect(icon).toBeVisible();
  const geometry = await page.evaluate(() => {
    const footer = document.querySelector('.site-footer')!.getBoundingClientRect();
    const main = document.querySelector('main')!.getBoundingClientRect();
    return { footerTop: footer.top, mainBottom: main.bottom };
  });
  expect(geometry.footerTop).toBeGreaterThanOrEqual(geometry.mainBottom - 1);
});

test('article displays its reading time and links its tags to the filtered archive', async ({ page }) => {
  await page.goto('/blog/');
  const card = page.locator('[data-blog-card]').filter({
    has: page.getByRole('heading', { name: 'An Introduction' }),
  });
  const readingTime = await card.getByText(/^\d+ min read$/).innerText();

  await card.getByRole('link', { name: 'An Introduction', exact: true }).click();
  const header = page.locator('.post-header');
  await expect(header.getByText(readingTime, { exact: true })).toBeVisible();
  await header.getByRole('link', { name: 'Life', exact: true }).click();

  await expect(page).toHaveURL(/\/blog\/\?tag=Life$/);
  await expect(page.getByRole('button', { name: /^Life\b/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(card).toBeVisible();
});

test('homepage keeps Current Focus and omits the retired Now page links', async ({ page, request }, info) => {
  await page.goto('/');
  const focus = page.locator('.panel-header').filter({
    has: page.getByRole('heading', { name: 'My Current Focus' }),
  });
  await expect(focus).toBeVisible();
  await expect(focus.getByRole('link')).toHaveCount(0);

  if (info.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
  }
  const links = page.locator('#site-nav-links');
  await expect(links.getByRole('link', { name: 'About' })).toBeVisible();
  await expect(links.getByRole('link', { name: 'Now', exact: true })).toHaveCount(0);
  await expect(page.locator('a[href="/now"], a[href="/now/"]')).toHaveCount(0);
  expect((await request.get('/now/')).status()).toBe(404);
});
