import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('404')) throw new Error(message.text());
  });
});

test('strona główna prowadzi do projektu, a projekt do następnego', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await page.getByRole('link', { name: 'Biblioteka z cegły' }).first().click();
  await expect(page).toHaveURL('/projekty/biblioteka-z-cegly');
  await expect(page.getByRole('heading', { level: 1, name: 'Biblioteka z cegły' })).toBeVisible();
  const next = page.getByRole('link', { name: 'Łaźnia miejska' });
  await next.focus();
  await next.press('Enter');
  await expect(page).toHaveURL('/projekty/laznia-miejska');
});

test('przewijanie przecina kolejne projekty', async ({ page }) => {
  await page.goto('/');
  const second = page.locator('[data-state]').nth(1);
  await expect(second).toHaveAttribute('data-state', 'next');
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.2));
  await expect(second).toHaveAttribute('data-state', 'open');
});

test('katalog filtruje i zmienia skalę', async ({ page }) => {
  await page.goto('/projekty');
  const items = page.locator('main li:has(img)');
  await expect(items).toHaveCount(6);
  await page.getByRole('button', { name: 'Dom', exact: true }).click();
  await expect(items).toHaveCount(2);
  const before = await items.first().boundingBox();
  await page.getByRole('button', { name: '1:500' }).click();
  await expect.poll(async () => (await items.first().boundingBox())!.width).toBeLessThan(before!.width);
});

test('galeria działa z klawiatury', async ({ page }) => {
  await page.goto('/projekty/dom-w-stodole');
  const opener = page.getByRole('button', { name: /Powiększ zdjęcie/ }).first();
  await opener.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const caption = await dialog.getByRole('img').getAttribute('alt');
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByRole('img')).not.toHaveAttribute('alt', caption!);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('przełącznik języka zostaje przy tym samym projekcie', async ({ page }) => {
  await page.goto('/projekty/laznia-miejska');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL('/en/projects/laznia-miejska');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1, name: 'City baths' })).toBeVisible();
});

test('nic nie wystaje poza ekran', async ({ page }) => {
  for (const path of ['/', '/projekty', '/projekty/kladka-nad-kanalem', '/o-mnie', '/en']) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('ograniczony ruch pokazuje projekty jeden pod drugim', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const tops = await page.locator('article').evaluateAll((sheets) => sheets.map((sheet) => sheet.getBoundingClientRect().top));
  expect(new Set(tops).size).toBe(tops.length);
});

test('adresy, których nie ma, zwracają 404', async ({ page }) => {
  for (const path of ['/projekty/nie-ma', '/en/projects/nie-ma', '/cokolwiek', '/og/nie-ma']) {
    expect((await page.request.get(path)).status(), path).toBe(404);
  }
});

test('dane dla wyszukiwarek są kompletne', async ({ page }) => {
  const seen = new Set<string>();
  for (const path of ['/', '/projekty', '/o-mnie', '/projekty/laznia-miejska', '/en', '/en/projects', '/en/about']) {
    await page.goto(path);
    const description = (await page.locator('meta[name="description"]').getAttribute('content'))!;
    expect(description.length, path).toBeGreaterThan(20);
    const key = `${await page.title()} ${description}`;
    expect(seen.has(key), path).toBe(false);
    seen.add(key);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(new URL(canonical!).pathname).toBe(path);
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(3);
    const cover = await page.locator('meta[property="og:image"]').getAttribute('content');
    const image = await page.request.get(cover!);
    expect(image.headers()['content-type']).toBe('image/jpeg');
  }
  await page.goto('/projekty/laznia-miejska');
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(data['@graph'].map((node: { '@type': string }) => node['@type'])).toEqual(['CreativeWork', 'BreadcrumbList']);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  expect(await (await page.request.get('/sitemap.xml')).text()).toContain('/en/about');
  expect(await (await page.request.get('/robots.txt')).text()).toContain('Disallow: /panel');
});
