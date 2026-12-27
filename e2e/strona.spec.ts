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
  const project = page.getByRole('link', { name: 'Zobacz projekt Dom na łące' });
  await project.focus();
  await project.press('Enter');
  await expect(page).toHaveURL('/projekty/dom-na-lace');
  await expect(page.getByRole('heading', { level: 1, name: 'Dom na łące' })).toBeVisible();
  const next = page.getByRole('link', { name: 'Następny projekt Dom z drewna' });
  await next.focus();
  await next.press('Enter');
  await expect(page).toHaveURL('/projekty/dom-z-drewna');
});

test('przycisk wprowadza przez drzwi do drugiego projektu', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Wejdź do środka' }).click();
  await expect(page.locator('[data-walk]')).toHaveAttribute('data-place', '1');
  const caption = page.locator('[data-caption]', { hasText: 'Dom z drewna' });
  await expect(caption).toHaveAttribute('data-active');
  await expect(page.locator('[data-intro]')).not.toHaveAttribute('data-active');
});

test('kliknięcie w zdjęcie otwiera projekt, który widać', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Wejdź do środka' }).click();
  await expect(page.locator('[data-caption]', { hasText: 'Dom z drewna' })).toHaveAttribute('data-active');
  await page.waitForTimeout(1200);
  const { width, height } = page.viewportSize()!;
  await page.mouse.click(width * 0.6, height * 0.35);
  await expect(page).toHaveURL('/projekty/dom-z-drewna');
});

test('katalog filtruje projekty', async ({ page }) => {
  await page.goto('/projekty');
  const items = page.locator('main li:has(img)');
  await expect(items).toHaveCount(9);
  await page.getByRole('button', { name: 'Dom', exact: true }).click();
  await expect(items).toHaveCount(4);
});

test('galeria działa z klawiatury', async ({ page }) => {
  await page.goto('/projekty/dom-z-okiennicami');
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
  await page.goto('/projekty/dom-w-lesie');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL('/en/projects/dom-w-lesie');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1, name: 'House in the forest' })).toBeVisible();
});

test('nic nie wystaje poza ekran', async ({ page }) => {
  for (const path of ['/', '/projekty', '/projekty/dom-na-lace', '/o-mnie', '/en']) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('ograniczony ruch pokazuje projekty jeden pod drugim', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-walk]')).not.toHaveAttribute('data-place');
  await expect(page.getByRole('heading', { level: 2, name: 'Dom w lesie' })).toBeVisible();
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
  for (const path of ['/', '/projekty', '/o-mnie', '/projekty/dom-w-lesie', '/en', '/en/projects', '/en/about']) {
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
  await page.goto('/projekty/dom-w-lesie');
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(data['@graph'].map((node: { '@type': string }) => node['@type'])).toEqual(['CreativeWork', 'BreadcrumbList']);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  const sitemap = await (await page.request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('/en/projects');
  expect(sitemap).not.toContain('/en/about');
  await page.goto('/o-mnie');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  expect(await (await page.request.get('/robots.txt')).text()).toContain('Disallow: /panel');
});
