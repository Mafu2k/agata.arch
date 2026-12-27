import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { PASSWORD } from './dane';

test.describe.configure({ mode: 'serial' });

const photo = async (name: string, background: string, width = 1500, height = 1000) => ({
  name,
  mimeType: 'image/jpeg',
  buffer: await sharp({ create: { width, height, channels: 3, background } })
    .withExif({ IFD0: { Copyright: 'poufne' } })
    .jpeg()
    .toBuffer(),
});

const LINES = '<rect x="200" y="150" width="800" height="400" fill="none" stroke="#000" stroke-width="12"/>';

const drawing = async (name: string) => ({
  name,
  mimeType: 'image/png',
  buffer: await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700">${LINES}</svg>`))
    .flatten({ background: '#ffffff' })
    .png()
    .toBuffer(),
});

async function logIn(page: Page) {
  await page.goto('/panel');
  await page.getByLabel('Hasło').fill(PASSWORD);
  await page.getByRole('button', { name: 'Zaloguj' }).click();
  await expect(page.getByRole('heading', { name: 'Projekty' })).toBeVisible();
}

const save = async (page: Page) => {
  await page.getByRole('button', { name: 'Zapisz' }).click();
  await expect(page.getByRole('status')).toContainText('Zapisane.');
};

test('bez hasła nie da się nic zobaczyć ani wysłać', async ({ page, baseURL }) => {
  for (const path of ['/panel', '/panel/o-mnie', '/panel/historia', '/panel/projekt/nowy', '/panel/podglad/przyklad-dom-w-lesie']) {
    await page.goto(path);
    await expect(page, path).toHaveURL('/panel/logowanie');
  }
  const { buffer: data } = await photo('a.jpg', '#336699');
  const send = (origin?: string) =>
    page.request.post('/api/panel/zdjecia', { data, headers: origin ? { origin } : {} });
  expect((await send()).status()).toBe(403);
  expect((await send('https://zlo.example')).status()).toBe(403);
  expect((await send(baseURL!)).status()).toBe(401);
});

test('złe hasło jest odrzucane, a dobre daje bezpieczne ciasteczko', async ({ page, context }) => {
  await page.goto('/panel/logowanie');
  await page.getByLabel('Hasło').fill('zupelnie-inne-haslo');
  await page.getByRole('button', { name: 'Zaloguj' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('nie pasuje');
  await logIn(page);
  const cookie = (await context.cookies()).find(({ name }) => name === 'panel');
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'Strict' });
});

test('nowy projekt trafia na stronę, można go schować i cofnąć zmianę', async ({ page, baseURL }) => {
  test.setTimeout(90_000);
  await logIn(page);
  await page.getByRole('link', { name: 'Dodaj projekt' }).click();
  await page.getByLabel('Przeciągnij tu zdjęcia').setInputFiles([
    await photo('front.jpg', '#b8452f'),
    await photo('ogrod.jpg', '#2f6f8a', 5200, 3400),
    { name: 'notatki.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') },
  ]);
  await expect(page.getByLabel('Co widać na zdjęciu')).toHaveCount(2);
  await expect(page.getByText('to PDF')).toBeVisible();

  await page.getByRole('button', { name: 'Zapisz' }).click();
  await expect(page.getByText('Wpisz tytuł projektu')).toBeVisible();

  await page.getByLabel('Tytuł', { exact: true }).fill('Dom żółtej ćmy');
  await page.getByLabel('Miejsce').fill('Knurów');
  await page.getByLabel('Rok').fill('2026');
  await page.getByLabel('Co widać na zdjęciu').first().fill('Front domu');
  await page.getByLabel('Kilka zdań o projekcie').fill('Pierwszy akapit.\n\n<script>alert(1)</script>');
  await page.getByRole('button', { name: 'Ustaw jako okładkę' }).click();
  await page.getByRole('button', { name: 'Zaznacz okno albo drzwi' }).click();
  const corner = page.getByRole('button', { name: /^Lewy górny róg okna/ });
  await corner.press('ArrowLeft');
  await expect(corner).toHaveAttribute('style', /left: 39\.6%/);
  await corner.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await corner.boundingBox())!;
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 - 60, y + height / 2 - 40, { steps: 4 });
  await page.mouse.up();
  await expect(corner).not.toHaveAttribute('style', /left: 39\.6%/);
  const marked = await corner.evaluate((handle) => handle.style.cssText);
  await page.getByRole('button', { name: 'Odtwórz przejście' }).click();
  await save(page);
  await page.reload();
  await expect(page.getByLabel('Tytuł', { exact: true })).toHaveValue('Dom żółtej ćmy');
  expect(await corner.evaluate((handle) => handle.style.cssText)).toBe(marked);

  const visitor = await page.context().browser()!.newPage({ baseURL });
  await visitor.goto('/');
  await expect(visitor.getByRole('link', { name: 'Zobacz projekt Dom żółtej ćmy' })).toBeVisible();
  await visitor.goto('/projekty/dom-zoltej-cmy');
  await expect(visitor.getByRole('heading', { level: 1, name: 'Dom żółtej ćmy' })).toBeVisible();
  await expect(visitor.getByText('<script>alert(1)</script>')).toBeVisible();
  await expect(visitor.locator('meta[name="robots"]')).toHaveAttribute('content', /^index/);
  expect(await (await visitor.request.get('/sitemap.xml')).text()).toContain('/projekty/dom-zoltej-cmy');
  expect((await visitor.request.get('/og/dom-zoltej-cmy')).status()).toBe(200);

  const data = JSON.parse((await visitor.locator('script[type="application/ld+json"]').textContent())!);
  const file = await (await visitor.request.get(data['@graph'][0].image[0].contentUrl)).body();
  const metadata = await sharp(file).metadata();
  expect(metadata.exif).toBeUndefined();
  expect(metadata.width).toBeLessThanOrEqual(2800);

  await page.getByLabel('Widoczny na stronie').uncheck();
  await save(page);
  expect((await visitor.request.get('/projekty/dom-zoltej-cmy')).status()).toBe(404);
  expect((await visitor.request.get('/en/projects/dom-zoltej-cmy')).status()).toBe(404);

  await page.goto('/panel/historia');
  await page.getByRole('button', { name: 'Przywróć' }).first().click();
  await expect(page.getByRole('status')).toContainText('Strona wróciła');
  await expect.poll(async () => (await visitor.request.get('/projekty/dom-zoltej-cmy')).status()).toBe(200);
  await visitor.close();
});

test('rzut z panelu można obracać na stronie', async ({ page }) => {
  await logIn(page);
  await page.getByRole('link', { name: /Dom żółtej ćmy/ }).click();
  await page.getByLabel('Dodaj rzut').setInputFiles(await drawing('rzut.png'));
  await expect(page.getByRole('button', { name: 'Obróć rzut' })).toBeVisible();

  const right = page.locator('details').filter({ has: page.locator('summary', { hasText: 'Z prawej' }) });
  await right.locator('summary').click();
  await right.getByLabel('Dodaj elewację').setInputFiles(await drawing('prawa.png'));
  await expect(right.getByRole('button', { name: 'Usuń elewację' })).toBeVisible();
  await right.getByRole('group').getByRole('button').first().click();
  await right.getByRole('button', { name: /^Lewy górny róg ściany z prawej/ }).press('ArrowLeft');
  await save(page);

  await page.goto('/projekty/dom-zoltej-cmy');
  const plan = page.getByRole('img', { name: 'Rzut, Dom żółtej ćmy' });
  await expect(plan).toHaveJSProperty('complete', true);
  const [width, height] = await plan.evaluate((image) => [image.getAttribute('width'), image.getAttribute('height')].map(Number));
  expect(width / height).toBeCloseTo(812 / 412, 1);
  await page.getByRole('button', { name: 'Obróć rzut' }).click();
  await page.getByRole('button', { name: 'Z prawej' }).click();
  await expect(page.getByRole('button', { name: 'Z prawej' })).toHaveAttribute('aria-pressed', 'true');
});

test('kolejność, przykłady i dane kontaktowe', async ({ page }) => {
  await logIn(page);
  const titles = page.getByRole('main').getByRole('listitem').locator('strong');
  await page.getByRole('button', { name: 'Przesuń niżej: Dom żółtej ćmy' }).click();
  await expect(titles.nth(1)).toHaveText('Dom żółtej ćmy');
  await page.reload();
  await expect(titles.nth(1)).toHaveText('Dom żółtej ćmy');

  await page.getByRole('button', { name: 'Usuń przykłady' }).click();
  await page.getByRole('button', { name: 'Tak, usuń przykłady' }).click();
  await expect(titles).toHaveCount(1);

  await page.goto('/panel/o-mnie');
  await page.getByLabel('Instagram').fill('http://instagram.com/x');
  await page.getByRole('button', { name: 'Zapisz' }).click();
  await expect(page.getByText('https://', { exact: false }).last()).toBeVisible();
  await page.getByLabel('Instagram').fill('https://instagram.com/przyklad');
  await page.getByLabel('Miasto').fill('Gliwice');
  await save(page);
  await page.goto('/');
  await expect(page).toHaveTitle(/Gliwice/);
  await expect(page.getByRole('link', { name: 'Instagram' })).toHaveAttribute('rel', /noopener/);
});

test('edycja w dwóch kartach nie nadpisuje zmian', async ({ page, context }) => {
  await logIn(page);
  await page.getByRole('link', { name: /Dom żółtej ćmy/ }).click();
  await expect(page.getByLabel('Miejsce')).toBeVisible();
  const other = await context.newPage();
  await other.goto(page.url());
  await other.getByLabel('Miejsce').fill('Rybnik');
  await save(other);
  await page.getByLabel('Miejsce').fill('Żory');
  await page.getByRole('button', { name: 'Zapisz' }).click();
  await expect(page.getByRole('status')).toContainText('w innej karcie');
});

test('pliki spoza zdjęć są niedostępne', async ({ page }) => {
  for (const path of ['/media/..%2F..%2Fpackage.json', '/media/%2e%2e%2ftresc', '/media/nie-ma.webp']) {
    expect((await page.request.get(path)).status(), path).toBe(404);
  }
});
